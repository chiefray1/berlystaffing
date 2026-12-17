import crypto from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { createAdminClient, isSupabaseAdminConfigured } from "@/lib/supabase/admin";
import { logAudit } from "@/lib/services/audit";
import { sendEmail, isEmailConfigured, wrapEmailHtml } from "@/lib/integrations/email";
import {
  isWhatsAppConfigured,
  sendWhatsApp,
  sendWhatsAppDocument,
} from "@/lib/integrations/whatsapp";
import { isSmsConfigured, sendSms } from "@/lib/integrations/sms";
import { makeRef } from "./local-store";
import { findRecord, listRecords, patchRecord, removeRecord, saveRecord } from "./store";
import {
  buildCoverLetter,
  buildDispatchMessage,
  buildManualLinks,
  buildSmsMessage,
  defaultSubject,
  type DispatchChannel,
  type DispatchChannelResult,
  type DispatchDocument,
  type DispatchStatus,
  type DocumentAudience,
  type DocumentDispatch,
  type EngagementDetails,
  type LibraryDocument,
} from "@/lib/content/deployment-documents";

const DOCUMENT_BUCKET = "company-documents";
const LOCAL_DIR = path.join(process.cwd(), ".data", "document-library");
const MAX_ATTACHMENT_TOTAL = 15 * 1024 * 1024;
const DISPATCH_VALID_DAYS = 30;

export type DispatchActor = { id?: string | null; email?: string | null };

export type CreateDispatchInput = {
  audience: DocumentAudience;
  recipientName: string;
  recipientEmail?: string;
  recipientPhone?: string;
  subject?: string;
  letterBody?: string;
  engagement: EngagementDetails;
  documentIds: string[];
  channels: DispatchChannel[];
  sendNow?: boolean;
  relatedType?: string;
  relatedId?: string;
};

type AnyRow = Record<string, unknown>;

function text(row: AnyRow, ...keys: string[]) {
  for (const key of keys) {
    const value = row[key];
    if (value !== undefined && value !== null && String(value).trim() !== "") return String(value);
  }
  return "";
}

function asArray<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

export function normalizeLibraryDocument(row: AnyRow): LibraryDocument {
  return {
    id: String(row.id || ""),
    audience: (text(row, "audience") || "staff") as DocumentAudience,
    name: text(row, "name") || text(row, "file_name") || "Document",
    description: text(row, "description") || null,
    fileName: text(row, "file_name", "fileName") || "document.docx",
    storageBucket: text(row, "storage_bucket", "storageBucket") || DOCUMENT_BUCKET,
    storagePath: text(row, "storage_path", "storagePath") || "",
    mimeType:
      text(row, "mime_type", "mimeType") ||
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    sizeBytes: Number(row.size_bytes ?? row.sizeBytes ?? 0) || null,
    isActive: row.is_active === false || row.isActive === false ? false : true,
    createdAt: text(row, "created_at", "createdAt") || null,
  };
}

export function normalizeDispatch(row: AnyRow): DocumentDispatch {
  return {
    id: String(row.id || ""),
    reference: text(row, "reference") || "",
    audience: (text(row, "audience") || "staff") as DocumentAudience,
    engagementType: text(row, "engagement_type", "engagementType") || "staff_deployment",
    recipientName: text(row, "recipient_name", "recipientName") || "",
    recipientEmail: text(row, "recipient_email", "recipientEmail") || null,
    recipientPhone: text(row, "recipient_phone", "recipientPhone") || null,
    subject: text(row, "subject") || "Beryl document pack",
    message: text(row, "message") || null,
    letterBody: text(row, "letter_body", "letterBody") || null,
    documents: asArray<DispatchDocument>(row.documents),
    channels: asArray<DispatchChannel>(row.channels),
    channelResults: asArray<DispatchChannelResult>(
      row.channel_results ?? row.channelResults,
    ),
    status: (text(row, "status") || "draft") as DispatchStatus,
    accessToken: text(row, "access_token", "accessToken") || "",
    expiresAt: text(row, "expires_at", "expiresAt") || null,
    sentAt: text(row, "sent_at", "sentAt") || null,
    createdAt: text(row, "created_at", "createdAt") || null,
    relatedType: text(row, "related_type", "relatedType") || null,
    relatedId: text(row, "related_id", "relatedId") || null,
  };
}

export function dispatchConfig() {
  return {
    email: isEmailConfigured(),
    whatsapp: isWhatsAppConfigured(),
    sms: isSmsConfigured(),
  };
}

export async function listLibraryDocuments(): Promise<LibraryDocument[]> {
  const rows = await listRecords("document_library");
  return rows
    .map((row) => normalizeLibraryDocument(row))
    .filter((row) => row.id)
    .sort((a, b) => {
      if (a.audience !== b.audience) return a.audience.localeCompare(b.audience);
      return a.name.localeCompare(b.name);
    });
}

export async function listDispatches(): Promise<DocumentDispatch[]> {
  const rows = await listRecords("document_dispatches");
  return rows
    .map((row) => normalizeDispatch(row))
    .filter((row) => row.id)
    .sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")));
}

export function isDispatchExpired(expiresAt?: string | null) {
  if (!expiresAt) return false;
  const time = new Date(expiresAt).getTime();
  return Number.isFinite(time) && time < Date.now();
}

export async function getDispatchByToken(token: string): Promise<DocumentDispatch | null> {
  if (!token || token.length < 20) return null;
  const rows = await listRecords("document_dispatches");
  const row = rows.find((item) => text(item, "access_token", "accessToken") === token);
  return row ? normalizeDispatch(row) : null;
}

function safeFileName(name: string) {
  const cleaned = name
    .replace(/[^a-zA-Z0-9._-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return cleaned.slice(-140) || "document";
}

function extensionOf(name: string) {
  const match = name.toLowerCase().match(/\.([a-z0-9]+)$/);
  return match?.[1] || "";
}

function mimeFor(fileName: string, fallback: string) {
  const ext = extensionOf(fileName);
  if (ext === "pdf") return "application/pdf";
  if (ext === "doc") return "application/msword";
  if (ext === "docx") return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
  if (ext === "png") return "image/png";
  if (ext === "jpg" || ext === "jpeg") return "image/jpeg";
  return fallback || "application/octet-stream";
}

async function ensureBucket() {
  const admin = createAdminClient();
  const { error } = await admin.storage.getBucket(DOCUMENT_BUCKET);
  if (error) {
    await admin.storage.createBucket(DOCUMENT_BUCKET, {
      public: false,
      fileSizeLimit: 10 * 1024 * 1024,
      allowedMimeTypes: [
        "application/pdf",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "image/png",
        "image/jpeg",
      ],
    });
  }
  return admin;
}

export async function storeDocumentFile(options: {
  file: File;
  audience: DocumentAudience;
}): Promise<{
  fileName: string;
  storageBucket: string;
  storagePath: string;
  mimeType: string;
  sizeBytes: number;
}> {
  const { file, audience } = options;
  if (!file || typeof file === "string") throw new Error("A document file is required.");
  if (file.size <= 0) throw new Error("The uploaded file is empty.");
  if (file.size > 10 * 1024 * 1024) throw new Error("Documents must be 10MB or smaller.");
  const ext = extensionOf(file.name);
  if (!["pdf", "doc", "docx", "png", "jpg", "jpeg"].includes(ext)) {
    throw new Error("Upload a PDF, Word document, PNG or JPEG file.");
  }

  const fileName = safeFileName(file.name);
  const storagePath = `library/${audience}/${Date.now()}-${fileName}`;
  const mimeType = mimeFor(fileName, file.type);
  const buffer = Buffer.from(await file.arrayBuffer());

  if (isSupabaseAdminConfigured()) {
    const admin = await ensureBucket();
    const { error } = await admin.storage.from(DOCUMENT_BUCKET).upload(storagePath, buffer, {
      contentType: mimeType,
      upsert: false,
    });
    if (error) throw new Error(error.message);
    return {
      fileName,
      storageBucket: DOCUMENT_BUCKET,
      storagePath,
      mimeType,
      sizeBytes: file.size,
    };
  }

  const absolute = path.join(LOCAL_DIR, storagePath);
  await fs.mkdir(path.dirname(absolute), { recursive: true });
  await fs.writeFile(absolute, buffer);
  return {
    fileName,
    storageBucket: "local",
    storagePath,
    mimeType,
    sizeBytes: file.size,
  };
}

export async function createLibraryDocument(options: {
  file: File;
  audience: DocumentAudience;
  name: string;
  description?: string;
}): Promise<LibraryDocument> {
  const stored = await storeDocumentFile({ file: options.file, audience: options.audience });
  const now = new Date().toISOString();
  const saved = await saveRecord("document_library", {
    id: crypto.randomUUID(),
    audience: options.audience,
    name: options.name,
    description: options.description || "",
    ...stored,
    isActive: true,
    createdAt: now,
    updatedAt: now,
  });
  return normalizeLibraryDocument(saved);
}

export async function deleteLibraryDocument(id: string) {
  const row = await findRecord("document_library", id);
  if (!row) return false;
  const document = normalizeLibraryDocument(row);

  if (document.storagePath) {
    try {
      if (isSupabaseAdminConfigured() && document.storageBucket !== "local") {
        const admin = createAdminClient();
        await admin.storage.from(document.storageBucket || DOCUMENT_BUCKET).remove([document.storagePath]);
      } else {
        const absolute = path.join(LOCAL_DIR, document.storagePath);
        if (absolute.startsWith(LOCAL_DIR)) await fs.unlink(absolute).catch(() => undefined);
      }
    } catch {
      // Removing the metadata still removes it from the library.
    }
  }

  return removeRecord("document_library", id);
}

export async function readDocumentFile(document: DispatchDocument | LibraryDocument): Promise<{
  buffer: Buffer;
  mimeType: string;
  fileName: string;
} | null> {
  if (!document.storagePath) return null;
  const mimeType = document.mimeType || mimeFor(document.fileName, "application/octet-stream");

  if (isSupabaseAdminConfigured() && document.storageBucket !== "local") {
    try {
      const admin = createAdminClient();
      const { data, error } = await admin.storage
        .from(document.storageBucket || DOCUMENT_BUCKET)
        .download(document.storagePath);
      if (error || !data) return null;
      return {
        buffer: Buffer.from(await data.arrayBuffer()),
        mimeType,
        fileName: document.fileName,
      };
    } catch {
      return null;
    }
  }

  try {
    const absolute = path.resolve(LOCAL_DIR, document.storagePath);
    if (!absolute.startsWith(path.resolve(LOCAL_DIR))) return null;
    return {
      buffer: await fs.readFile(absolute),
      mimeType,
      fileName: document.fileName,
    };
  } catch {
    return null;
  }
}

export function deliveryUrlFor(token: string, baseUrl?: string) {
  const base = (baseUrl || process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");
  return `${base}/delivery/${token}`;
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function emailBodyHtml(dispatch: DocumentDispatch, deliveryUrl: string) {
  const paragraphs = String(dispatch.letterBody || "")
    .split(/\n{2,}/)
    .map((paragraph) => `<p style="margin:0 0 14px">${escapeHtml(paragraph).replace(/\n/g, "<br/>")}</p>`)
    .join("");
  const docs = dispatch.documents
    .map(
      (document) =>
        `<li style="margin:4px 0">${escapeHtml(document.name)} <span style="color:#7a8683">(${escapeHtml(document.fileName)})</span></li>`,
    )
    .join("");
  return `${paragraphs}
    <p style="margin:20px 0 8px"><a href="${escapeHtml(deliveryUrl)}" style="display:inline-block;background:#2f5d57;color:#fff;text-decoration:none;padding:12px 20px;border-radius:999px;font-weight:600">Open secure document pack</a></p>
    <p style="margin:0 0 8px;font-size:13px;color:#7a8683">If the button does not work, copy this link: ${escapeHtml(deliveryUrl)}</p>
    ${docs ? `<p style="margin:16px 0 4px;font-weight:600">Attached documents</p><ul style="margin:0;padding-left:18px">${docs}</ul>` : ""}`;
}

export async function createDispatch(
  input: CreateDispatchInput,
  actor: DispatchActor,
  baseUrl?: string,
) {
  const allDocuments = await listLibraryDocuments();
  const selected = allDocuments.filter(
    (document) => input.documentIds.includes(document.id) && document.audience === input.audience,
  );
  if (selected.length === 0) {
    throw new Error("Select at least one document from the library for this recipient.");
  }

  const details = input.engagement;
  const subject = input.subject?.trim() || defaultSubject(input.audience, details);
  const letterBody =
    input.letterBody?.trim() ||
    buildCoverLetter({
      audience: input.audience,
      recipientName: input.recipientName,
      details,
      documentNames: selected.map((document) => document.name),
    });

  const now = new Date().toISOString();
  const expiresAt = new Date(Date.now() + DISPATCH_VALID_DAYS * 24 * 60 * 60 * 1000).toISOString();
  const reference = makeRef("BDL");
  const accessToken = crypto.randomBytes(24).toString("base64url");

  const saved = await saveRecord("document_dispatches", {
    id: crypto.randomUUID(),
    reference,
    audience: input.audience,
    engagementType: input.audience === "staff" ? "staff_deployment" : "client_engagement",
    recipientName: input.recipientName,
    recipientEmail: input.recipientEmail || "",
    recipientPhone: input.recipientPhone || "",
    subject,
    message: "",
    letterBody,
    documents: selected.map((document) => ({
      id: document.id,
      name: document.name,
      fileName: document.fileName,
      mimeType: document.mimeType,
      sizeBytes: document.sizeBytes ?? null,
      storageBucket: document.storageBucket ?? DOCUMENT_BUCKET,
      storagePath: document.storagePath ?? "",
    })),
    channels: input.channels,
    channelResults: [],
    status: "draft",
    accessToken,
    expiresAt,
    sentAt: null,
    relatedType: input.relatedType || "",
    relatedId: input.relatedId || null,
    createdBy: actor.id || null,
    createdAt: now,
    updatedAt: now,
  });

  const dispatch = normalizeDispatch(saved);
  await logAudit({
    action: "document_dispatch.created",
    entityType: "document_dispatches",
    entityId: dispatch.id,
    actorId: actor.id ?? null,
    actorEmail: actor.email ?? null,
    details: {
      reference: dispatch.reference,
      audience: dispatch.audience,
      documentCount: dispatch.documents.length,
      channels: input.channels,
    },
  });

  if (input.sendNow) {
    return sendDispatch(dispatch.id, input.channels, actor, baseUrl);
  }

  const deliveryUrl = deliveryUrlFor(dispatch.accessToken, baseUrl);
  const message = buildDispatchMessage({
    audience: dispatch.audience,
    recipientName: dispatch.recipientName,
    reference: dispatch.reference,
    deliveryUrl,
  });
  return {
    dispatch,
    results: [] as DispatchChannelResult[],
    deliveryUrl,
    manualLinks: buildManualLinks({
      email: dispatch.recipientEmail,
      phone: dispatch.recipientPhone,
      subject: dispatch.subject,
      message,
    }),
  };
}

async function logChannelAttempts(
  dispatch: DocumentDispatch,
  results: DispatchChannelResult[],
) {
  const now = new Date().toISOString();
  for (const result of results) {
    try {
      await saveRecord("communications", {
        id: crypto.randomUUID(),
        recipient:
          result.channel === "email"
            ? dispatch.recipientEmail || ""
            : dispatch.recipientPhone || "",
        channel: result.channel,
        subject: dispatch.subject,
        message: dispatch.message || "",
        date: now,
        status: result.ok ? "sent" : result.provider === "none" ? "queued" : "failed",
        relatedType: "document_dispatch",
        relatedId: dispatch.id,
        createdAt: now,
        updatedAt: now,
      });
    } catch {
      // Logging is best-effort.
    }
  }
}

export async function sendDispatch(
  id: string,
  channels: DispatchChannel[],
  actor: DispatchActor,
  baseUrl?: string,
) {
  const row = await findRecord("document_dispatches", id);
  if (!row) throw new Error("Dispatch not found.");
  const dispatch = normalizeDispatch(row);
  if (dispatch.status === "cancelled") throw new Error("This dispatch was cancelled.");

  const requested = (channels.length ? channels : dispatch.channels.length ? dispatch.channels : ["email", "whatsapp", "sms"])
    .filter((channel, index, list) => list.indexOf(channel) === index);
  const deliveryUrl = deliveryUrlFor(dispatch.accessToken, baseUrl);
  const message = buildDispatchMessage({
    audience: dispatch.audience,
    recipientName: dispatch.recipientName,
    reference: dispatch.reference,
    deliveryUrl,
  });

  const results: DispatchChannelResult[] = [];
  const at = new Date().toISOString();

  const push = (
    channel: DispatchChannel,
    result: { ok: boolean; provider: string; error?: string },
    detail?: string,
  ) => {
    results.push({
      channel,
      ok: result.ok,
      provider: result.provider,
      error: result.error || null,
      detail: detail || null,
      at,
    });
  };

  if (requested.includes("email")) {
    if (!dispatch.recipientEmail) {
      push("email", { ok: false, provider: "none", error: "No email address on file." });
    } else if (!isEmailConfigured()) {
      push("email", {
        ok: false,
        provider: "none",
        error: "Email is not configured (RESEND_API_KEY / EMAIL_FROM).",
      });
    } else {
      const attachments: { filename: string; content: string; contentType: string }[] = [];
      let total = 0;
      let skipped = 0;
      for (const document of dispatch.documents) {
        const file = await readDocumentFile(document);
        if (!file) {
          skipped += 1;
          continue;
        }
        if (total + file.buffer.byteLength > MAX_ATTACHMENT_TOTAL) {
          skipped += 1;
          continue;
        }
        total += file.buffer.byteLength;
        attachments.push({
          filename: document.fileName,
          content: file.buffer.toString("base64"),
          contentType: document.mimeType,
        });
      }

      const result = await sendEmail({
        to: dispatch.recipientEmail,
        subject: dispatch.subject,
        html: wrapEmailHtml(dispatch.subject, emailBodyHtml(dispatch, deliveryUrl)),
        text: `${dispatch.letterBody || ""}\n\nSecure document pack: ${deliveryUrl}`,
        attachments,
      });
      push(
        "email",
        result,
        `${attachments.length} attachment(s)${skipped ? `, ${skipped} omitted (size or missing file)` : ""}`,
      );
    }
  }

  if (requested.includes("whatsapp")) {
    if (!dispatch.recipientPhone) {
      push("whatsapp", { ok: false, provider: "none", error: "No phone number on file." });
    } else if (!isWhatsAppConfigured()) {
      push("whatsapp", {
        ok: false,
        provider: "none",
        error: "WhatsApp is not configured (WHATSAPP_ACCESS_TOKEN / WHATSAPP_PHONE_NUMBER_ID).",
      });
    } else {
      const messageResult = await sendWhatsApp(dispatch.recipientPhone, message);
      let sentDocs = 0;
      let documentError = "";
      if (messageResult.ok) {
        for (const document of dispatch.documents) {
          const file = await readDocumentFile(document);
          if (!file) {
            documentError = `Could not read ${document.fileName}.`;
            continue;
          }
          const documentResult = await sendWhatsAppDocument(dispatch.recipientPhone, {
            filename: document.fileName,
            buffer: file.buffer,
            mimeType: document.mimeType,
            caption: document.name,
          });
          if (documentResult.ok) sentDocs += 1;
          else documentError = documentResult.error || "Document send failed.";
        }
      }
      push(
        "whatsapp",
        messageResult,
        messageResult.ok
          ? `${sentDocs}/${dispatch.documents.length} document(s) sent${documentError ? `; ${documentError}` : ""}`
          : undefined,
      );
    }
  }

  if (requested.includes("sms")) {
    if (!dispatch.recipientPhone) {
      push("sms", { ok: false, provider: "none", error: "No phone number on file." });
    } else if (!isSmsConfigured()) {
      push("sms", {
        ok: false,
        provider: "none",
        error: "SMS is not configured (TERMII_API_KEY / TERMII_SENDER_ID or TWILIO_*).",
      });
    } else {
      const result = await sendSms(
        dispatch.recipientPhone,
        buildSmsMessage({
          audience: dispatch.audience,
          reference: dispatch.reference,
          deliveryUrl,
        }),
      );
      push("sms", result, "Secure delivery link sent by text.");
    }
  }

  const anyOk = results.some((result) => result.ok);
  const allOk = results.length > 0 && results.every((result) => result.ok);
  const anyConfigured = results.some((result) => result.provider !== "none");
  const status: DispatchStatus = anyOk
    ? allOk
      ? "sent"
      : "partial"
    : anyConfigured
      ? "failed"
      : "ready";

  const expiryPassed = dispatch.expiresAt ? new Date(dispatch.expiresAt).getTime() < Date.now() : false;
  const updated = await patchRecord("document_dispatches", id, {
    channels: requested,
    channelResults: results,
    status,
    message,
    sentAt: anyOk ? at : dispatch.sentAt || null,
    expiresAt: expiryPassed
      ? new Date(Date.now() + DISPATCH_VALID_DAYS * 24 * 60 * 60 * 1000).toISOString()
      : dispatch.expiresAt,
  });

  const updatedDispatch = updated ? normalizeDispatch(updated) : { ...dispatch, status };
  await logChannelAttempts(updatedDispatch, results);

  if (anyOk) {
    try {
      await saveRecord("notifications", {
        id: crypto.randomUUID(),
        title: "Document pack sent",
        message: `${dispatch.audience === "staff" ? "Staff deployment" : "Client engagement"} pack for ${dispatch.recipientName} (${dispatch.reference}) was sent via ${results
          .filter((result) => result.ok)
          .map((result) => result.channel)
          .join(", ")}.`,
        type: "document_dispatch",
        link: "/dashboard/deployment-letters",
        status: "unread",
        createdAt: at,
      });
    } catch {
      // Notifications are non-critical.
    }
  }

  await logAudit({
    action: "document_dispatch.sent",
    entityType: "document_dispatches",
    entityId: id,
    actorId: actor.id ?? null,
    actorEmail: actor.email ?? null,
    details: {
      reference: dispatch.reference,
      status,
      channels: results.map((result) => ({
        channel: result.channel,
        ok: result.ok,
        provider: result.provider,
        error: result.error,
      })),
    },
  });

  return {
    dispatch: updatedDispatch,
    results,
    deliveryUrl,
    manualLinks: buildManualLinks({
      email: dispatch.recipientEmail,
      phone: dispatch.recipientPhone,
      subject: dispatch.subject,
      message,
    }),
  };
}

export async function deleteDispatch(id: string) {
  return removeRecord("document_dispatches", id);
}
