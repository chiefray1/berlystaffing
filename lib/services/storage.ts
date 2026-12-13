import { createAdminClient } from "@/lib/supabase/admin";

export const ALLOWED_BUCKETS = new Set(["cvs", "employee-documents", "company-assets"]);
export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

export type UploadResult = { ok: true; path: string; url: string } | { ok: false; error: string };

function safeName(name: string) {
  return name.replace(/[^a-zA-Z0-9._-]/g, "-").slice(-100) || "file";
}

export async function uploadFile(options: {
  file: File;
  bucket: string;
  folder?: string;
  signedSeconds?: number;
}): Promise<UploadResult> {
  const { file, bucket } = options;
  const folder = (options.folder || "general").replace(/[^a-zA-Z0-9/_-]/g, "").replace(/^\/+/, "");

  if (!ALLOWED_BUCKETS.has(bucket)) return { ok: false, error: "Unknown storage bucket." };
  if (!file || typeof file === "string") return { ok: false, error: "A file is required." };
  if (file.size === 0) return { ok: false, error: "The uploaded file is empty." };
  if (file.size > MAX_UPLOAD_BYTES) return { ok: false, error: "Files must be 10MB or smaller." };

  const admin = createAdminClient();
  const path = `${folder}/${Date.now()}-${safeName(file.name)}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const { error } = await admin.storage.from(bucket).upload(path, buffer, {
    contentType: file.type || "application/octet-stream",
    upsert: false,
  });

  if (error) return { ok: false, error: error.message };

  if (bucket === "company-assets") {
    const { data } = admin.storage.from(bucket).getPublicUrl(path);
    return { ok: true, path, url: data.publicUrl };
  }

  const { data, error: signError } = await admin.storage
    .from(bucket)
    .createSignedUrl(path, options.signedSeconds ?? 60 * 60 * 24 * 7);

  if (signError || !data?.signedUrl) {
    return { ok: false, error: signError?.message || "Could not create a signed URL." };
  }

  return { ok: true, path, url: data.signedUrl };
}
