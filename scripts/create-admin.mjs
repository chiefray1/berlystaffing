/**
 * Create (or promote) the first super administrator.
 * If the user already exists, the password is updated to the supplied value.
 * Usage: node scripts/create-admin.mjs <email> <password> [full name]
 * Requires NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local.
 */
import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

const envFile = path.join(process.cwd(), ".env.local");
if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, "utf8").split(/\r?\n/)) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^"|"$/g, "");
  }
}

const [email, password, fullName = "Beryl Administrator"] = process.argv.slice(2);
if (!email || !password) {
  console.error("Usage: node scripts/create-admin.mjs <email> <password> [full name]");
  process.exit(1);
}

const admin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const { data: org } = await admin.from("organizations").select("id").eq("slug", "beryl").maybeSingle();
if (!org?.id) {
  console.error("Beryl organization not found. Run migrations first.");
  process.exit(1);
}

let userId = null;
let existingName = null;
const { data: list } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
userId = list?.users?.find((u) => u.email?.toLowerCase() === email.toLowerCase())?.id ?? null;

if (!userId) {
  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: fullName, role: "super_admin" },
  });
  if (error) {
    console.error("createUser failed:", error.message);
    process.exit(1);
  }
  userId = data.user.id;
  console.log("Created auth user", email);
} else {
  console.log("Auth user already exists", email);
  const { data: profile } = await admin.from("profiles").select("full_name").eq("id", userId).maybeSingle();
  existingName = profile?.full_name ?? null;
  const { error: passwordError } = await admin.auth.admin.updateUserById(userId, { password });
  if (passwordError) {
    console.error("Could not update password:", passwordError.message);
    process.exit(1);
  }
  console.log("Updated admin password for", email);
}

const displayName = existingName || fullName;

await admin.from("profiles").upsert({
  id: userId,
  organization_id: org.id,
  full_name: displayName,
  email,
  is_active: true,
});

await admin.from("user_roles").upsert(
  { user_id: userId, organization_id: org.id, role: "super_admin" },
  { onConflict: "user_id,organization_id,role" },
);

console.log("Granted super_admin to", email);
console.log("USER_ID", userId);
