import { NextRequest, NextResponse } from "next/server";
import { uploadFile } from "@/lib/services/storage";
import { isSupabaseAdminConfigured } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "image/jpeg",
  "image/png",
]);

// Public forms may only upload into these folders. Documents are stored in the
// private `cvs` bucket; images (including image-format CVs) are stored in the
// private `employee-documents` bucket, which accepts both images and documents.
const ALLOWED_FOLDERS = new Set([
  "applications",
  "staff-resumes",
  "staff-photos",
  "client-passports",
]);

// Small best-effort throttle so the public upload route cannot be abused easily.
const hits = new Map<string, { count: number; resetAt: number }>();
function rateLimited(key: string) {
  const now = Date.now();
  const entry = hits.get(key);
  if (!entry || entry.resetAt < now) {
    hits.set(key, { count: 1, resetAt: now + 60_000 });
    return false;
  }
  entry.count += 1;
  return entry.count > 10;
}

export async function POST(req: NextRequest) {
  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json({ error: "File upload is not configured on this deployment." }, { status: 501 });
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (rateLimited(ip)) {
    return NextResponse.json({ error: "Too many uploads. Please wait a minute and try again." }, { status: 429 });
  }

  try {
    const form = await req.formData();
    const file = form.get("file");
    const requestedFolder = String(form.get("folder") || "applications").trim();
    const folder = ALLOWED_FOLDERS.has(requestedFolder) ? requestedFolder : null;
    if (!folder) {
      return NextResponse.json({ error: "Unknown upload destination." }, { status: 400 });
    }
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Choose a file to upload." }, { status: 400 });
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json({ error: "Your file must be 5MB or smaller." }, { status: 413 });
    }
    if (file.type && !ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json({ error: "Upload a PDF, Word document, JPEG, or PNG." }, { status: 415 });
    }

    const isImage = file.type.startsWith("image/");
    const result = await uploadFile({
      file,
      bucket: isImage ? "employee-documents" : "cvs",
      folder,
      signedSeconds: 60 * 60 * 24 * 30,
    });
    if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 });
    return NextResponse.json({
      ok: true,
      url: result.url,
      path: result.path,
      bucket: isImage ? "employee-documents" : "cvs",
    });
  } catch (e) {
    console.error("public upload error", e);
    return NextResponse.json({ error: "Could not upload the file right now." }, { status: 500 });
  }
}
