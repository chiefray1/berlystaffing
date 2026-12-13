import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/guards";
import { uploadFile } from "@/lib/services/storage";
import { logAudit } from "@/lib/services/audit";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const form = await req.formData().catch(() => null);
  if (!form) return NextResponse.json({ error: "Invalid upload." }, { status: 400 });

  const file = form.get("file");
  const bucket = String(form.get("bucket") || "employee-documents");
  const folder = String(form.get("folder") || "general");
  const signedDays = Number(form.get("signedDays") || 0);

  if (!(file instanceof File)) return NextResponse.json({ error: "A file is required." }, { status: 400 });

  const result = await uploadFile({
    file,
    bucket,
    folder,
    signedSeconds: signedDays > 0 ? Math.round(signedDays * 86_400) : undefined,
  });
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 });

  await logAudit({
    action: "file.uploaded",
    entityType: "storage",
    entityId: result.path,
    actorId: auth.profile?.id ?? null,
    actorEmail: auth.profile?.email ?? null,
    details: { bucket, folder, size: file.size, type: file.type },
  });

  return NextResponse.json(result);
}
