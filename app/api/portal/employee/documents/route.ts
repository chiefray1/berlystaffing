import { NextRequest, NextResponse } from "next/server";
import { createAdminClient, isSupabaseAdminConfigured } from "@/lib/supabase/admin";
import { getSessionProfile } from "@/lib/auth/session";
import { getOrgId } from "@/lib/services/store";
import { uploadFile } from "@/lib/services/storage";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json({ error: "Supabase is not configured." }, { status: 400 });
  }

  const profile = await getSessionProfile();
  if (!profile) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const form = await req.formData().catch(() => null);
  if (!form) return NextResponse.json({ error: "Invalid upload." }, { status: 400 });

  const file = form.get("file");
  const name = String(form.get("name") || (file instanceof File ? file.name : "Document")).trim();
  const category = String(form.get("category") || "Other").trim();

  if (!(file instanceof File)) return NextResponse.json({ error: "A file is required." }, { status: 400 });

  const admin = createAdminClient();
  const orgId = await getOrgId(admin);

  const email = profile.email?.toLowerCase() ?? null;
  let employeeQuery = admin.from("employees").select("id,full_name").eq("organization_id", orgId);
  employeeQuery = email ? employeeQuery.or(`user_id.eq.${profile.id},email.eq.${email}`) : employeeQuery.eq("user_id", profile.id);
  const { data: employee } = await employeeQuery.limit(1).maybeSingle();

  if (!employee?.id) {
    return NextResponse.json({ error: "No employee record is linked to your account yet. Contact HR." }, { status: 400 });
  }

  const upload = await uploadFile({
    file,
    bucket: "employee-documents",
    folder: `employees/${employee.id}`,
    signedSeconds: 60 * 60 * 24 * 365,
  });
  if (!upload.ok) return NextResponse.json({ error: upload.error }, { status: 400 });

  const { data, error } = await admin.from("employee_documents").insert({
    organization_id: orgId,
    employee_id: employee.id,
    employee_name: employee.full_name,
    name,
    category,
    file_url: upload.url,
    status: "pending_review",
  }).select("*").single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  await admin.from("notifications").insert({
    organization_id: orgId,
    title: "Document uploaded",
    message: `${employee.full_name ?? profile.email} uploaded ${name}.`,
    type: "document",
    link: "/dashboard/documents",
    status: "unread",
  });

  return NextResponse.json({ ok: true, document: data });
}
