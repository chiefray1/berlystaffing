/**
 * Seed the private document library from the desktop folders.
 *
 * Defaults:
 *   client folder: %USERPROFILE%/OneDrive/Desktop/client
 *   staff folder:  %USERPROFILE%/OneDrive/Desktop/staff
 * Override with CLIENT_DOCUMENTS_DIR and STAFF_DOCUMENTS_DIR.
 *
 * When Supabase is configured, files are uploaded to the private
 * `company-documents` bucket and metadata is stored in `document_library`.
 * Otherwise files are copied into `.data/document-library` and metadata is
 * written to `.data/document_library.json` (local demo mode).
 *
 * Usage: node scripts/seed-documents.mjs
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { createClient } from "@supabase/supabase-js";

const envFile = path.join(process.cwd(), ".env.local");
if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, "utf8").split(/\r?\n/)) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^"|"$/g, "").trim();
  }
}

const desktop = path.join(os.homedir(), "OneDrive", "Desktop");
const folders = [
  { audience: "client", dir: process.env.CLIENT_DOCUMENTS_DIR || path.join(desktop, "client") },
  { audience: "staff", dir: process.env.STAFF_DOCUMENTS_DIR || path.join(desktop, "staff") },
];

const FRIENDLY = {
  "doc-20261120-wa0016.docx": {
    name: "Deployment Letter",
    description: "Formal Beryl Technology Ltd. deployment letter included in the engagement pack.",
  },
  "mrs ifechi service agreement.docx": {
    name: "Client Service Agreement",
    description: "Service agreement for household staffing engagements.",
  },
  "adjusted home operating policy.docx": {
    name: "Home Operating Standards Policy",
    description: "Household operating standards policy for deployed domestic staff.",
  },
};

const MIME = {
  pdf: "application/pdf",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
};

const configured = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY,
);
const bucket = "company-documents";
const admin = configured
  ? createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
      auth: { persistSession: false },
    })
  : null;

function safeName(name) {
  return name.replace(/[^a-zA-Z0-9._-]/g, "-").replace(/-+/g, "-").slice(-140) || "document";
}

function titleFromFile(name) {
  return name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").replace(/\s+/g, " ").trim();
}

async function ensureBucket() {
  const { error } = await admin.storage.getBucket(bucket);
  if (!error) return;
  const { error: createError } = await admin.storage.createBucket(bucket, {
    public: false,
    fileSizeLimit: 10 * 1024 * 1024,
    allowedMimeTypes: Object.values(MIME),
  });
  if (createError && !/already exists/i.test(createError.message)) {
    throw new Error(`create bucket: ${createError.message}`);
  }
}

async function orgId() {
  const slug = process.env.DEFAULT_ORGANIZATION_SLUG || "beryl";
  const { data, error } = await admin
    .from("organizations")
    .select("id")
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data?.id) throw new Error(`Organization '${slug}' not found. Apply migrations first.`);
  return data.id;
}

async function seedSupabase() {
  await ensureBucket();
  const organizationId = await orgId();
  let added = 0;

  for (const folder of folders) {
    if (!fs.existsSync(folder.dir)) {
      console.warn(`skip missing folder: ${folder.dir}`);
      continue;
    }
    for (const fileName of fs.readdirSync(folder.dir).sort()) {
      const full = path.join(folder.dir, fileName);
      if (!fs.statSync(full).isFile()) continue;
      const ext = path.extname(fileName).slice(1).toLowerCase();
      if (!MIME[ext]) {
        console.warn(`skip unsupported file: ${fileName}`);
        continue;
      }
      const meta = FRIENDLY[fileName.toLowerCase()] || {
        name: titleFromFile(fileName),
        description: `Imported from the desktop ${folder.audience} folder.`,
      };
      const buffer = fs.readFileSync(full);
      const storagePath = `library/${folder.audience}/${safeName(fileName)}`;
      const { error: uploadError } = await admin.storage.from(bucket).upload(storagePath, buffer, {
        contentType: MIME[ext],
        upsert: true,
      });
      if (uploadError) throw new Error(`upload ${fileName}: ${uploadError.message}`);

      const { data: existing, error: findError } = await admin
        .from("document_library")
        .select("id")
        .eq("organization_id", organizationId)
        .eq("storage_path", storagePath)
        .maybeSingle();
      if (findError) throw new Error(findError.message);

      const record = {
        organization_id: organizationId,
        audience: folder.audience,
        name: meta.name,
        description: meta.description,
        file_name: fileName,
        storage_bucket: bucket,
        storage_path: storagePath,
        mime_type: MIME[ext],
        size_bytes: buffer.length,
        is_active: true,
      };

      if (existing?.id) {
        const { error } = await admin.from("document_library").update(record).eq("id", existing.id);
        if (error) throw new Error(error.message);
        console.log(`updated [${folder.audience}] ${meta.name} (${fileName})`);
      } else {
        const { error } = await admin.from("document_library").insert(record);
        if (error) throw new Error(error.message);
        console.log(`added   [${folder.audience}] ${meta.name} (${fileName})`);
      }
      added += 1;
    }
  }
  return added;
}

function seedLocal() {
  const dataDir = path.join(process.cwd(), ".data");
  const localDir = path.join(dataDir, "document-library");
  fs.mkdirSync(localDir, { recursive: true });
  const metadataFile = path.join(dataDir, "document_library.json");
  let existing = [];
  try {
    existing = JSON.parse(fs.readFileSync(metadataFile, "utf8"));
  } catch {
    existing = [];
  }
  if (!Array.isArray(existing)) existing = [];
  let added = 0;

  for (const folder of folders) {
    if (!fs.existsSync(folder.dir)) continue;
    for (const fileName of fs.readdirSync(folder.dir).sort()) {
      const full = path.join(folder.dir, fileName);
      if (!fs.statSync(full).isFile()) continue;
      const ext = path.extname(fileName).slice(1).toLowerCase();
      if (!MIME[ext]) continue;
      const meta = FRIENDLY[fileName.toLowerCase()] || {
        name: titleFromFile(fileName),
        description: `Imported from the desktop ${folder.audience} folder.`,
      };
      const storagePath = `library/${folder.audience}/${safeName(fileName)}`;
      const target = path.join(localDir, storagePath);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.copyFileSync(full, target);
      const record = {
        id: existing.find((item) => item.storagePath === storagePath)?.id || crypto.randomUUID(),
        audience: folder.audience,
        name: meta.name,
        description: meta.description,
        fileName,
        storageBucket: "local",
        storagePath,
        mimeType: MIME[ext],
        sizeBytes: fs.statSync(full).size,
        isActive: true,
      };
      const index = existing.findIndex((item) => item.storagePath === storagePath);
      if (index >= 0) existing[index] = record;
      else existing.push(record);
      console.log(`copied  [${folder.audience}] ${meta.name} (${fileName})`);
      added += 1;
    }
  }
  fs.writeFileSync(metadataFile, JSON.stringify(existing, null, 2), "utf8");
  return added;
}

try {
  if (configured) {
    const count = await seedSupabase();
    console.log(`Done. ${count} document(s) synced to Supabase storage + document_library.`);
  } else {
    const count = seedLocal();
    console.log(`Done. ${count} document(s) synced to local .data/document_library.`);
  }
} catch (error) {
  console.error("Seed failed:", error instanceof Error ? error.message : error);
  process.exit(1);
}
