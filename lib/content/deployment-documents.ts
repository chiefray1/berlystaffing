/**
 * Deployment letters and document-dispatch content.
 *
 * Pure helpers shared by the dashboard composer, server actions and the
 * tokenised public delivery page. No server-only imports belong here.
 */

export type DocumentAudience = "client" | "staff";
export type DispatchChannel = "email" | "whatsapp" | "sms";
export type DispatchStatus = "draft" | "ready" | "sent" | "partial" | "failed" | "cancelled";

export type LibraryDocument = {
  id: string;
  audience: DocumentAudience;
  name: string;
  description?: string | null;
  fileName: string;
  storageBucket?: string | null;
  storagePath?: string | null;
  mimeType: string;
  sizeBytes?: number | null;
  isActive?: boolean;
  createdAt?: string | null;
};

export type DispatchDocument = {
  id: string;
  name: string;
  fileName: string;
  mimeType: string;
  sizeBytes?: number | null;
  storageBucket?: string | null;
  storagePath?: string | null;
};

export type DispatchChannelResult = {
  channel: DispatchChannel;
  ok: boolean;
  provider: string;
  error?: string | null;
  detail?: string | null;
  at: string;
};

export type DocumentDispatch = {
  id: string;
  reference: string;
  audience: DocumentAudience;
  engagementType: string;
  recipientName: string;
  recipientEmail?: string | null;
  recipientPhone?: string | null;
  subject: string;
  message?: string | null;
  letterBody?: string | null;
  documents: DispatchDocument[];
  channels: DispatchChannel[];
  channelResults: DispatchChannelResult[];
  status: DispatchStatus;
  accessToken: string;
  expiresAt?: string | null;
  sentAt?: string | null;
  createdAt?: string | null;
  relatedType?: string | null;
  relatedId?: string | null;
};

export type EngagementDetails = {
  position: string;
  clientName: string;
  staffName: string;
  location: string;
  startDate: string;
  monthlySalary: string;
  workHours: string;
  offDays: string;
  notes: string;
};

export const AUDIENCE_LABELS: Record<DocumentAudience, string> = {
  client: "Client",
  staff: "Staff",
};

export const CHANNEL_LABELS: Record<DispatchChannel, string> = {
  email: "Email",
  whatsapp: "WhatsApp",
  sms: "SMS / Text",
};

export const DISPATCH_STATUS_LABELS: Record<DispatchStatus, string> = {
  draft: "Draft",
  ready: "Ready to send",
  sent: "Sent",
  partial: "Partially sent",
  failed: "Failed",
  cancelled: "Cancelled",
};

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export function longDate(value?: string | null) {
  if (!value) return "";
  const parts = String(value).slice(0, 10).split("-").map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) return String(value);
  const [year, month, day] = parts;
  return `${day} ${MONTHS[month - 1] || ""} ${year}`.trim();
}

export function todayLongDate() {
  return longDate(new Date().toISOString().slice(0, 10));
}

export function defaultSubject(audience: DocumentAudience, details: EngagementDetails) {
  const role = details.position.trim();
  if (audience === "staff") {
    return role
      ? `Deployment Letter – ${role}`
      : "Deployment Letter – Beryl Technology Ltd.";
  }
  const client = details.clientName.trim();
  return client
    ? `Client Engagement Pack – ${client}`
    : "Client Engagement Pack – Beryl Technology Ltd.";
}

function detailLines(details: EngagementDetails, audience: DocumentAudience) {
  const rows: [string, string][] = [];
  if (details.position.trim()) rows.push(["Position / role", details.position.trim()]);
  if (audience === "staff" && details.clientName.trim()) {
    rows.push(["Deployed to", details.clientName.trim()]);
  }
  if (audience === "client" && details.staffName.trim()) {
    rows.push(["Deployed staff", details.staffName.trim()]);
  }
  if (details.location.trim()) rows.push(["Work location", details.location.trim()]);
  if (details.startDate.trim()) rows.push(["Start date", longDate(details.startDate)]);
  if (details.monthlySalary.trim()) {
    rows.push([
      audience === "staff" ? "Monthly salary" : "Monthly service fee",
      details.monthlySalary.trim(),
    ]);
  }
  if (details.workHours.trim()) rows.push(["Work hours", details.workHours.trim()]);
  if (details.offDays.trim()) rows.push(["Off days", details.offDays.trim()]);
  return rows;
}

export function buildCoverLetter(options: {
  audience: DocumentAudience;
  recipientName: string;
  details: EngagementDetails;
  documentNames: string[];
  reference?: string;
}) {
  const { audience, details, documentNames, reference } = options;
  const recipient = options.recipientName.trim() || (audience === "staff" ? "Staff member" : "Client");
  const role = details.position.trim();
  const subject = defaultSubject(audience, details);
  const rows = detailLines(details, audience);
  const docs = documentNames.filter(Boolean);

  const intro =
    audience === "staff"
      ? `We are pleased to confirm your deployment${role ? ` as ${role}` : ""}${
          details.clientName.trim() ? ` with ${details.clientName.trim()}` : ""
        }${details.location.trim() ? ` at ${details.location.trim()}` : ""}${
          details.startDate.trim() ? `, commencing ${longDate(details.startDate)}` : ""
        }.`
      : `Thank you for engaging Beryl Technology Ltd. We are pleased to confirm the deployment${
          details.staffName.trim() ? ` of ${details.staffName.trim()}` : ""
        }${role ? ` as ${role}` : ""}${details.location.trim() ? ` at ${details.location.trim()}` : ""}${
          details.startDate.trim() ? `, commencing ${longDate(details.startDate)}` : ""
        }.`;

  const closing =
    audience === "staff"
      ? "Please review the attached deployment letter and related documents carefully. Kindly confirm your acceptance and contact the Beryl office if anything needs clarification."
      : "The attached pack contains your service agreement and related documents. Please review, sign where indicated, and return a signed copy to Beryl Technology Ltd. If anything needs clarification, please contact the office.";

  const lines = [
    "BERYL TECHNOLOGY LTD.",
    "…Your Human Capital Development Partner",
    "0903 390 5066 · beryldomestics@gmail.com",
    "",
    todayLongDate(),
    "",
    `Dear ${recipient},`,
    "",
    `RE: ${subject.toUpperCase()}`,
    "",
    intro,
    "",
  ];

  if (rows.length) {
    lines.push("Engagement details:");
    for (const [label, value] of rows) lines.push(`• ${label}: ${value}`);
    lines.push("");
  }

  if (details.notes.trim()) {
    lines.push("Additional notes:", details.notes.trim(), "");
  }

  lines.push(closing, "");

  if (docs.length) {
    lines.push("Documents in this pack:");
    docs.forEach((name) => lines.push(`• ${name}`));
    lines.push("");
  }

  lines.push(
    "You can also view and download the pack securely using the link shared with this letter.",
    "",
  );

  if (reference) lines.push(`Reference: ${reference}`, "");

  lines.push(
    "Yours faithfully,",
    "For: Beryl Technology Ltd.",
    "Management",
    "",
    "Beryl Technology Ltd. · 0903 390 5066 · beryldomestics@gmail.com",
  );

  return lines.join("\n");
}

export function buildDispatchMessage(options: {
  audience: DocumentAudience;
  recipientName: string;
  reference: string;
  deliveryUrl: string;
}) {
  const { audience, recipientName, reference, deliveryUrl } = options;
  const name = recipientName.trim() || (audience === "staff" ? "Staff member" : "Client");
  const pack = audience === "staff" ? "deployment pack" : "client engagement pack";
  return [
    `Dear ${name},`,
    "",
    `Your Beryl Technology Ltd. ${pack} is ready (${reference}).`,
    "Open the secure link below to read your letter and download the documents:",
    deliveryUrl,
    "",
    "For questions, call 0903 390 5066 or email beryldomestics@gmail.com.",
  ].join("\n");
}

export function buildSmsMessage(options: {
  audience: DocumentAudience;
  reference: string;
  deliveryUrl: string;
}) {
  const pack = options.audience === "staff" ? "deployment pack" : "engagement pack";
  return `Beryl Technology Ltd: your ${pack} (${options.reference}) is ready. Open ${options.deliveryUrl}`;
}

export function buildManualLinks(options: {
  email?: string | null;
  phone?: string | null;
  subject: string;
  message: string;
}) {
  const email = String(options.email || "").trim();
  const phone = String(options.phone || "").trim();
  const digits = phone.replace(/\D/g, "").replace(/^0/, "234");
  return {
    email: email
      ? `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(options.subject)}&body=${encodeURIComponent(options.message)}`
      : "",
    whatsapp: digits ? `https://wa.me/${digits}?text=${encodeURIComponent(options.message)}` : "",
    sms: phone ? `sms:${phone.replace(/[^\d+]/g, "")}?body=${encodeURIComponent(options.message)}` : "",
  };
}

export function formatFileSize(bytes?: number | null) {
  if (!bytes || bytes <= 0) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
