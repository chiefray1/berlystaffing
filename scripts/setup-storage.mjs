/**
 * Create the Supabase Storage buckets used by the platform.
 * Usage: node scripts/setup-storage.mjs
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

const admin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});

const buckets = [
  { name: "cvs", public: false, limit: 10 * 1024 * 1024, types: ["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"] },
  { name: "employee-documents", public: false, limit: 10 * 1024 * 1024, types: ["application/pdf", "image/jpeg", "image/png", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"] },
  { name: "company-assets", public: true, limit: 5 * 1024 * 1024, types: ["image/jpeg", "image/png", "image/webp", "image/svg+xml"] },
  { name: "company-documents", public: false, limit: 10 * 1024 * 1024, types: ["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "image/jpeg", "image/png"] },
];

const { data: existing } = await admin.storage.listBuckets();
const names = new Set((existing ?? []).map((b) => b.name));

for (const bucket of buckets) {
  if (names.has(bucket.name)) {
    console.log("exists", bucket.name);
    continue;
  }
  const { error } = await admin.storage.createBucket(bucket.name, {
    public: bucket.public,
    fileSizeLimit: bucket.limit,
    allowedMimeTypes: bucket.types,
  });
  if (error) {
    console.error("failed", bucket.name, error.message);
  } else {
    console.log("created", bucket.name);
  }
}
