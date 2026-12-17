"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Copy,
  ExternalLink,
  Eye,
  FileText,
  FolderOpen,
  Loader2,
  Mail,
  MessageSquare,
  RefreshCw,
  Send,
  Smartphone,
  Trash2,
  Users,
} from "lucide-react";
import { DashboardShell } from "@/components/dashboard/shell";
import { StatusPill } from "@/components/dashboard/admin-collection-page";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  AUDIENCE_LABELS,
  CHANNEL_LABELS,
  DISPATCH_STATUS_LABELS,
  buildCoverLetter,
  defaultSubject,
  formatFileSize,
  longDate,
  type DispatchChannel,
  type DispatchChannelResult,
  type DocumentAudience,
  type DocumentDispatch,
  type EngagementDetails,
  type LibraryDocument,
} from "@/lib/content/deployment-documents";

type AnyRecord = Record<string, unknown>;

type DispatchConfig = { email: boolean; whatsapp: boolean; sms: boolean };

type SendResult = {
  dispatch: DocumentDispatch;
  results: DispatchChannelResult[];
  deliveryUrl: string;
  manualLinks: { email: string; whatsapp: string; sms: string };
};

type FormState = {
  recipientName: string;
  recipientEmail: string;
  recipientPhone: string;
  position: string;
  clientName: string;
  staffName: string;
  location: string;
  startDate: string;
  monthlySalary: string;
  workHours: string;
  offDays: string;
  notes: string;
  subject: string;
};

const EMPTY_FORM: FormState = {
  recipientName: "",
  recipientEmail: "",
  recipientPhone: "",
  position: "",
  clientName: "",
  staffName: "",
  location: "",
  startDate: "",
  monthlySalary: "",
  workHours: "",
  offDays: "",
  notes: "",
  subject: "",
};

const inputClass =
  "flex h-11 w-full rounded-xl border border-[#d9d3ca] bg-white px-3 text-sm text-[#2f3a38] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9fc0b8]";

function txt(row: AnyRecord | undefined, ...keys: string[]) {
  if (!row) return "";
  for (const key of keys) {
    const value = row[key];
    if (value !== undefined && value !== null && String(value).trim() !== "") return String(value);
  }
  return "";
}

function rowName(row: AnyRecord | undefined) {
  return txt(row, "fullName", "full_name", "name", "contactPerson", "contact_person");
}

function engagementFromForm(form: FormState): EngagementDetails {
  return {
    position: form.position,
    clientName: form.clientName,
    staffName: form.staffName,
    location: form.location,
    startDate: form.startDate,
    monthlySalary: form.monthlySalary,
    workHours: form.workHours,
    offDays: form.offDays,
    notes: form.notes,
  };
}

export default function DeploymentLettersPage() {
  const [audience, setAudience] = useState<DocumentAudience>("staff");
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [source, setSource] = useState("");
  const [letterOverride, setLetterOverride] = useState<string | null>(null);
  const [selectedDocs, setSelectedDocs] = useState<string[] | null>(null);
  const [channels, setChannels] = useState<DispatchChannel[]>(["email", "whatsapp", "sms"]);

  const [docs, setDocs] = useState<LibraryDocument[]>([]);
  const [dispatches, setDispatches] = useState<DocumentDispatch[]>([]);
  const [config, setConfig] = useState<DispatchConfig>({ email: false, whatsapp: false, sms: false });
  const [staffRegs, setStaffRegs] = useState<AnyRecord[]>([]);
  const [employees, setEmployees] = useState<AnyRecord[]>([]);
  const [clients, setClients] = useState<AnyRecord[]>([]);
  const [clientRegs, setClientRegs] = useState<AnyRecord[]>([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [result, setResult] = useState<SendResult | null>(null);
  const [selected, setSelected] = useState<DocumentDispatch | null>(null);
  const [resending, setResending] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [dispatchRes, docsRes, staffRes, empRes, clientRes, clientRegRes] = await Promise.all([
        fetch("/api/admin/document-dispatches", { cache: "no-store" }),
        fetch("/api/admin/document-library", { cache: "no-store" }),
        fetch("/api/admin/staff_registrations", { cache: "no-store" }),
        fetch("/api/admin/employees", { cache: "no-store" }),
        fetch("/api/admin/clients", { cache: "no-store" }),
        fetch("/api/admin/client_registrations", { cache: "no-store" }),
      ]);
      const dispatchData = await dispatchRes.json();
      const docsData = await docsRes.json();
      setDispatches(dispatchData.items || []);
      if (dispatchData.config) setConfig(dispatchData.config);
      setDocs(docsData.items || []);
      setStaffRegs(((await staffRes.json()).items || []) as AnyRecord[]);
      setEmployees(((await empRes.json()).items || []) as AnyRecord[]);
      setClients(((await clientRes.json()).items || []) as AnyRecord[]);
      setClientRegs(((await clientRegRes.json()).items || []) as AnyRecord[]);
    } catch {
      setError("Could not load the document library and dispatch history.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      const query = new URLSearchParams(window.location.search).get("audience");
      if (query === "client" || query === "staff") setAudience(query);
      void load();
    }, 0);
    return () => clearTimeout(timer);
  }, [load]);

  const availableDocs = useMemo(
    () => docs.filter((document) => document.audience === audience && document.isActive !== false),
    [docs, audience],
  );

  const activeSelected = useMemo(
    () => selectedDocs ?? availableDocs.map((document) => document.id),
    [selectedDocs, availableDocs],
  );

  const selectedSet = useMemo(() => new Set(activeSelected), [activeSelected]);

  const generatedLetter = useMemo(
    () =>
      buildCoverLetter({
        audience,
        recipientName: form.recipientName || (audience === "staff" ? "Staff member" : "Client"),
        details: engagementFromForm(form),
        documentNames: availableDocs
          .filter((document) => selectedSet.has(document.id))
          .map((document) => document.name),
      }),
    [audience, form, availableDocs, selectedSet],
  );

  const letterBody = letterOverride ?? generatedLetter;

  const sourceOptions = useMemo(() => {
    if (audience === "staff") {
      return [
        ...employees.map((row) => ({
          value: `employee:${txt(row, "id")}`,
          label: `Employee — ${rowName(row)}${txt(row, "employeeCode", "employee_code") ? ` (${txt(row, "employeeCode", "employee_code")})` : ""}`,
        })),
        ...staffRegs.map((row) => ({
          value: `staff_registration:${txt(row, "id")}`,
          label: `Staff registration — ${rowName(row)}${txt(row, "reference") ? ` (${txt(row, "reference")})` : ""}`,
        })),
      ];
    }
    return [
      ...clients.map((row) => ({
        value: `client:${txt(row, "id")}`,
        label: `Client — ${rowName(row)}`,
      })),
      ...clientRegs.map((row) => ({
        value: `client_registration:${txt(row, "id")}`,
        label: `Client registration — ${rowName(row)}${txt(row, "reference") ? ` (${txt(row, "reference")})` : ""}`,
      })),
    ];
  }, [audience, employees, staffRegs, clients, clientRegs]);

  function switchAudience(next: DocumentAudience) {
    if (next === audience) return;
    setAudience(next);
    setSource("");
    setLetterOverride(null);
    setSelectedDocs(null);
    setResult(null);
    setError("");
    setNotice("");
    setForm({
      ...EMPTY_FORM,
      subject: "",
    });
  }

  function applySource(value: string) {
    setSource(value);
    if (!value) return;
    const [kind, id] = value.split(":");
    if (kind === "employee") {
      const row = employees.find((item) => txt(item, "id") === id);
      if (!row) return;
      setForm((prev) => ({
        ...prev,
        recipientName: rowName(row),
        recipientEmail: txt(row, "email"),
        recipientPhone: txt(row, "phone"),
        position: prev.position || txt(row, "jobTitle", "job_title"),
        location: prev.location || txt(row, "workLocation", "work_location"),
      }));
    } else if (kind === "staff_registration") {
      const row = staffRegs.find((item) => txt(item, "id") === id);
      if (!row) return;
      const roles = Array.isArray(row.staffCategories)
        ? row.staffCategories.join(", ")
        : Array.isArray(row.staff_categories)
          ? row.staff_categories.join(", ")
          : "";
      setForm((prev) => ({
        ...prev,
        recipientName: rowName(row),
        recipientEmail: txt(row, "email"),
        recipientPhone: txt(row, "phone"),
        position: prev.position || roles,
        location: prev.location || txt(row, "city"),
      }));
    } else if (kind === "client") {
      const row = clients.find((item) => txt(item, "id") === id);
      if (!row) return;
      setForm((prev) => ({
        ...prev,
        recipientName: txt(row, "contactPerson", "contact_person") || rowName(row),
        recipientEmail: txt(row, "email"),
        recipientPhone: txt(row, "phone"),
        clientName: rowName(row),
        location: prev.location || txt(row, "location", "address"),
      }));
    } else if (kind === "client_registration") {
      const row = clientRegs.find((item) => txt(item, "id") === id);
      if (!row) return;
      setForm((prev) => ({
        ...prev,
        recipientName: rowName(row),
        recipientEmail: txt(row, "email"),
        recipientPhone: txt(row, "phone"),
        clientName: rowName(row),
        location:
          prev.location || txt(row, "houseAddress", "house_address", "workAddress", "work_address"),
      }));
    }
  }

  function toggleDoc(id: string) {
    setSelectedDocs(
      activeSelected.includes(id)
        ? activeSelected.filter((item) => item !== id)
        : [...activeSelected, id],
    );
  }

  function toggleChannel(channel: DispatchChannel) {
    setChannels((current) =>
      current.includes(channel) ? current.filter((item) => item !== channel) : [...current, channel],
    );
  }

  async function submit(sendNow: boolean) {
    setError("");
    setNotice("");
    setResult(null);
    if (form.recipientName.trim().length < 2) {
      setError("Enter the recipient's name.");
      return;
    }
    if (!form.recipientEmail.trim() && !form.recipientPhone.trim()) {
      setError("Add an email address or phone number for the recipient.");
      return;
    }
    if (activeSelected.length === 0) {
      setError("Select at least one document to include in the pack.");
      return;
    }
    if (sendNow && channels.length === 0) {
      setError("Choose at least one channel (email, WhatsApp or SMS).");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/document-dispatches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          audience,
          recipientName: form.recipientName,
          recipientEmail: form.recipientEmail,
          recipientPhone: form.recipientPhone,
          subject: form.subject,
          letterBody,
          engagement: engagementFromForm(form),
          documentIds: activeSelected,
          channels: channels.length ? channels : ["email"],
          sendNow,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not create the dispatch.");
      setResult(data as SendResult);
      setNotice(
        sendNow
          ? `Pack ${data.dispatch.reference} processed. See the delivery status below.`
          : `Pack ${data.dispatch.reference} saved as a draft.`,
      );
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create the dispatch.");
    } finally {
      setSubmitting(false);
    }
  }

  async function resend(dispatch: DocumentDispatch) {
    setResending(true);
    setError("");
    setNotice("");
    try {
      const res = await fetch(`/api/admin/document-dispatches/${dispatch.id}/send`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          channels: dispatch.channels.length ? dispatch.channels : ["email", "whatsapp", "sms"],
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not resend the pack.");
      setResult(data as SendResult);
      setSelected(data.dispatch as DocumentDispatch);
      setNotice(`Pack ${dispatch.reference} processed again. Check the delivery status.`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not resend the pack.");
    } finally {
      setResending(false);
    }
  }

  async function removeDispatch(dispatch: DocumentDispatch) {
    if (!confirm(`Delete dispatch ${dispatch.reference}? The secure link will stop working.`)) return;
    await fetch(`/api/admin/document-dispatches?id=${encodeURIComponent(dispatch.id)}`, {
      method: "DELETE",
    });
    if (selected?.id === dispatch.id) setSelected(null);
    await load();
  }

  async function copyLink(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      setNotice("Secure delivery link copied.");
    } catch {
      setNotice(`Copy this link: ${url}`);
    }
  }

  function dispatchLink(dispatch: DocumentDispatch) {
    if (typeof window === "undefined") return `/delivery/${dispatch.accessToken}`;
    return `${window.location.origin}/delivery/${dispatch.accessToken}`;
  }

  const channelCards: { value: DispatchChannel; configured: boolean; icon: React.ComponentType<{ className?: string }> }[] = [
    { value: "email", configured: config.email, icon: Mail },
    { value: "whatsapp", configured: config.whatsapp, icon: MessageSquare },
    { value: "sms", configured: config.sms, icon: Smartphone },
  ];

  const defaultSubj = defaultSubject(audience, engagementFromForm(form));

  return (
    <DashboardShell
      title="Deployment Letters & Document Packs"
      description="Send deployment letters, service agreements and operating policies to staff and clients by email, WhatsApp and SMS from one secure dashboard."
      actions={
        <Link
          href="/dashboard/document-library"
          className="inline-flex items-center gap-2 rounded-full border border-[#d6d0c8] bg-white px-4 py-2 text-sm font-medium text-[#3f5f59] hover:bg-[#f8f6f2]"
        >
          <FolderOpen className="h-4 w-4" /> Document library
        </Link>
      }
    >
      <div className="space-y-6">
        {error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>
        )}
        {notice && (
          <div className="rounded-2xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">{notice}</div>
        )}

        {result && (
          <div className="rounded-2xl border border-[#cfe3d8] bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#356a56]">
                  Document pack ready
                </p>
                <h2 className="mt-1 font-display text-2xl text-[#223332]">
                  {result.dispatch.reference} · {AUDIENCE_LABELS[result.dispatch.audience]} pack
                </h2>
                <p className="mt-1 text-sm text-[#6a7a77]">
                  For {result.dispatch.recipientName} · {result.dispatch.subject}
                </p>
              </div>
              <span className="inline-flex items-center gap-2 rounded-full bg-[#e7f2ec] px-3 py-1.5 text-sm font-medium text-[#356a56]">
                <CheckCircle2 className="h-4 w-4" /> {DISPATCH_STATUS_LABELS[result.dispatch.status] || result.dispatch.status}
              </span>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl border border-[#e6e0d8] bg-[#fcfaf7] px-4 py-3 text-sm">
              <code className="min-w-0 flex-1 truncate text-xs text-[#42504e]">{result.deliveryUrl}</code>
              <Button type="button" variant="outline" size="sm" onClick={() => void copyLink(result.deliveryUrl)}>
                <Copy className="h-3.5 w-3.5" /> Copy link
              </Button>
              <Link
                href={`/delivery/${result.dispatch.accessToken}`}
                target="_blank"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#d6d0c8] bg-white px-3 py-1.5 text-xs font-medium text-[#2f5d57] hover:bg-[#f8f6f2]"
              >
                <ExternalLink className="h-3.5 w-3.5" /> Preview delivery page
              </Link>
            </div>

            <div className="mt-4 grid gap-3 md:grid-cols-3">
              {channelCards.map((channel) => {
                const outcome = result.results.find((item) => item.channel === channel.value);
                const Icon = channel.icon;
                return (
                  <div key={channel.value} className="rounded-xl border border-[#e6e0d8] p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 text-sm font-medium text-[#2f3a38]">
                        <Icon className="h-4 w-4 text-[#4f7470]" /> {CHANNEL_LABELS[channel.value]}
                      </span>
                      {outcome?.ok ? (
                        <span className="rounded-full bg-[#e7f2ec] px-2 py-0.5 text-[11px] font-medium text-[#356a56]">
                          Sent
                        </span>
                      ) : outcome?.provider === "none" ? (
                        <span className="rounded-full bg-[#fff4e5] px-2 py-0.5 text-[11px] font-medium text-[#8a6530]">
                          Not configured
                        </span>
                      ) : outcome ? (
                        <span className="rounded-full bg-[#f9ecec] px-2 py-0.5 text-[11px] font-medium text-[#a44f4f]">
                          Failed
                        </span>
                      ) : (
                        <span className="rounded-full bg-[#f4f1ed] px-2 py-0.5 text-[11px] font-medium text-[#6a7a77]">
                          Not attempted
                        </span>
                      )}
                    </div>
                    {outcome?.detail ? (
                      <p className="mt-2 text-xs leading-5 text-[#6a7a77]">{outcome.detail}</p>
                    ) : null}
                    {outcome?.error ? (
                      <p className="mt-2 text-xs leading-5 text-[#a44f4f]">{outcome.error}</p>
                    ) : null}
                  </div>
                );
              })}
            </div>

            <div className="mt-4 rounded-xl border border-[#e6e0d8] bg-white p-4">
              <p className="text-sm font-medium text-[#2f3a38]">Manual send / share</p>
              <p className="mt-1 text-xs leading-5 text-[#6a7a77]">
                Providers marked “Not configured” can still be sent right away from your own WhatsApp,
                SMS app or email app using these pre-filled links.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {result.manualLinks.whatsapp && (
                  <a
                    href={result.manualLinks.whatsapp}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-[#1f7a4d] px-4 py-2 text-sm font-medium text-white hover:bg-[#19643f]"
                  >
                    <MessageSquare className="h-4 w-4" /> WhatsApp
                  </a>
                )}
                {result.manualLinks.sms && (
                  <a
                    href={result.manualLinks.sms}
                    className="inline-flex items-center gap-2 rounded-full bg-[#0c2a6c] px-4 py-2 text-sm font-medium text-white hover:bg-[#0a2157]"
                  >
                    <Smartphone className="h-4 w-4" /> SMS / Text
                  </a>
                )}
                {result.manualLinks.email && (
                  <a
                    href={result.manualLinks.email}
                    className="inline-flex items-center gap-2 rounded-full bg-[#f22c2d] px-4 py-2 text-sm font-medium text-white hover:bg-[#d32425]"
                  >
                    <Mail className="h-4 w-4" /> Email
                  </a>
                )}
              </div>
            </div>
          </div>
        )}

        <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
          {/* Composer */}
          <section className="space-y-6">
            <div className="rounded-2xl border border-[#e6e0d8] bg-white p-6">
              <h2 className="font-display text-2xl text-[#223332]">1. Who is this pack for?</h2>
              <p className="mt-1 text-sm text-[#6a7a77]">
                Choose whether you are deploying a staff member or engaging a client.
              </p>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => switchAudience("staff")}
                  className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition ${
                    audience === "staff"
                      ? "border-[#2f5d57] bg-[#eff6f4]"
                      : "border-[#e6e0d8] bg-white hover:border-[#cfdad6]"
                  }`}
                >
                  <span className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-[#dcebe7] text-[#2f5d57]">
                    <Users className="h-5 w-5" />
                  </span>
                  <span>
                    <span className="block font-semibold text-[#223332]">Staff deployment</span>
                    <span className="mt-1 block text-xs leading-5 text-[#6a7a77]">
                      Send a deployment letter and staff pack to a staff member.
                    </span>
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => switchAudience("client")}
                  className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition ${
                    audience === "client"
                      ? "border-[#2f5d57] bg-[#eff6f4]"
                      : "border-[#e6e0d8] bg-white hover:border-[#cfdad6]"
                  }`}
                >
                  <span className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-[#dcebe7] text-[#2f5d57]">
                    <Building2 className="h-5 w-5" />
                  </span>
                  <span>
                    <span className="block font-semibold text-[#223332]">Client engagement</span>
                    <span className="mt-1 block text-xs leading-5 text-[#6a7a77]">
                      Send the service agreement and client pack to a client.
                    </span>
                  </span>
                </button>
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <Label htmlFor="dispatch-source">Pre-fill from a record (optional)</Label>
                  <select
                    id="dispatch-source"
                    value={source}
                    onChange={(event) => applySource(event.target.value)}
                    className={`${inputClass} mt-2`}
                  >
                    <option value="">Enter recipient details manually</option>
                    {sourceOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <Label htmlFor="recipient-name">Recipient name *</Label>
                  <Input
                    id="recipient-name"
                    className="mt-2"
                    value={form.recipientName}
                    onChange={(event) => setForm({ ...form, recipientName: event.target.value })}
                    placeholder={audience === "staff" ? "e.g. Mrs. Ada Obi" : "e.g. Mrs. Ifeanyi Saliu"}
                  />
                </div>
                <div>
                  <Label htmlFor="recipient-email">Email address</Label>
                  <Input
                    id="recipient-email"
                    type="email"
                    className="mt-2"
                    value={form.recipientEmail}
                    onChange={(event) => setForm({ ...form, recipientEmail: event.target.value })}
                    placeholder="name@example.com"
                  />
                </div>
                <div>
                  <Label htmlFor="recipient-phone">Phone number (WhatsApp / SMS)</Label>
                  <Input
                    id="recipient-phone"
                    type="tel"
                    className="mt-2"
                    value={form.recipientPhone}
                    onChange={(event) => setForm({ ...form, recipientPhone: event.target.value })}
                    placeholder="0803 000 0000"
                  />
                </div>
                <div>
                  <Label htmlFor="recipient-subject">Subject (optional)</Label>
                  <Input
                    id="recipient-subject"
                    className="mt-2"
                    value={form.subject}
                    onChange={(event) => setForm({ ...form, subject: event.target.value })}
                    placeholder={defaultSubj}
                  />
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-[#e6e0d8] bg-white p-6">
              <h2 className="font-display text-2xl text-[#223332]">2. Engagement details</h2>
              <p className="mt-1 text-sm text-[#6a7a77]">
                These details are written into the letter. Leave any field blank if it is not yet agreed.
              </p>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="eng-position">Position / role</Label>
                  <Input
                    id="eng-position"
                    className="mt-2"
                    value={form.position}
                    onChange={(event) => setForm({ ...form, position: event.target.value })}
                    placeholder="e.g. Live-in Nanny"
                  />
                </div>
                <div>
                  <Label htmlFor="eng-client">
                    {audience === "staff" ? "Deployed to (client / organisation)" : "Client / organisation"}
                  </Label>
                  <Input
                    id="eng-client"
                    className="mt-2"
                    value={form.clientName}
                    onChange={(event) => setForm({ ...form, clientName: event.target.value })}
                    placeholder="Client name or organisation"
                  />
                </div>
                {audience === "client" ? (
                  <div>
                    <Label htmlFor="eng-staff">Deployed staff name</Label>
                    <Input
                      id="eng-staff"
                      className="mt-2"
                      value={form.staffName}
                      onChange={(event) => setForm({ ...form, staffName: event.target.value })}
                      placeholder="Staff member being deployed"
                    />
                  </div>
                ) : null}
                <div>
                  <Label htmlFor="eng-location">Work location</Label>
                  <Input
                    id="eng-location"
                    className="mt-2"
                    value={form.location}
                    onChange={(event) => setForm({ ...form, location: event.target.value })}
                    placeholder="e.g. Wuye, Abuja"
                  />
                </div>
                <div>
                  <Label htmlFor="eng-start">Start date</Label>
                  <Input
                    id="eng-start"
                    type="date"
                    className="mt-2"
                    value={form.startDate}
                    onChange={(event) => setForm({ ...form, startDate: event.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="eng-salary">
                    {audience === "staff" ? "Monthly salary" : "Monthly service fee"}
                  </Label>
                  <Input
                    id="eng-salary"
                    className="mt-2"
                    value={form.monthlySalary}
                    onChange={(event) => setForm({ ...form, monthlySalary: event.target.value })}
                    placeholder="e.g. ₦120,000"
                  />
                </div>
                <div>
                  <Label htmlFor="eng-hours">Work hours</Label>
                  <Input
                    id="eng-hours"
                    className="mt-2"
                    value={form.workHours}
                    onChange={(event) => setForm({ ...form, workHours: event.target.value })}
                    placeholder="e.g. 9 hours daily"
                  />
                </div>
                <div>
                  <Label htmlFor="eng-off">Off days / rest</Label>
                  <Input
                    id="eng-off"
                    className="mt-2"
                    value={form.offDays}
                    onChange={(event) => setForm({ ...form, offDays: event.target.value })}
                    placeholder="e.g. 24 hours bi-weekly"
                  />
                </div>
                <div className="sm:col-span-2">
                  <Label htmlFor="eng-notes">Additional notes</Label>
                  <Textarea
                    id="eng-notes"
                    className="mt-2"
                    rows={3}
                    value={form.notes}
                    onChange={(event) => setForm({ ...form, notes: event.target.value })}
                    placeholder="Anything else the recipient should know..."
                  />
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-[#e6e0d8] bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-2xl text-[#223332]">3. Letter</h2>
                  <p className="mt-1 text-sm text-[#6a7a77]">
                    Auto-generated from the details above. You can edit it before sending.
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setLetterOverride(null);
                    setNotice("");
                  }}
                >
                  <RefreshCw className="h-3.5 w-3.5" /> Regenerate letter
                </Button>
              </div>
              <Textarea
                aria-label="Letter body"
                className="mt-4 min-h-[320px] font-mono text-[13px] leading-6"
                value={letterBody}
                onChange={(event) => setLetterOverride(event.target.value)}
              />
            </div>
          </section>

          {/* Right rail */}
          <section className="space-y-6">
            <div className="rounded-2xl border border-[#e6e0d8] bg-white p-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-2xl text-[#223332]">4. Documents</h2>
                  <p className="mt-1 text-sm text-[#6a7a77]">
                    {AUDIENCE_LABELS[audience]} pack · {availableDocs.length} available
                  </p>
                </div>
                <Link href="/dashboard/document-library" className="text-xs font-medium text-[#2f5d57] underline underline-offset-4">
                  Manage library
                </Link>
              </div>

              {availableDocs.length === 0 ? (
                <div className="mt-4 rounded-xl border border-dashed border-[#d8dfe7] p-5 text-sm leading-6 text-[#6a7a77]">
                  No active {AUDIENCE_LABELS[audience].toLowerCase()} documents yet. Upload the pack files in
                  the{" "}
                  <Link href="/dashboard/document-library" className="font-medium text-[#2f5d57] underline">
                    Document Library
                  </Link>
                  .
                </div>
              ) : (
                <div className="mt-4 space-y-2">
                  {availableDocs.map((document) => (
                    <label
                      key={document.id}
                      className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition ${
                        selectedSet.has(document.id)
                          ? "border-[#2f5d57] bg-[#f2f8f6]"
                          : "border-[#e6e0d8] bg-white hover:border-[#cfdad6]"
                      }`}
                    >
                      <input
                        type="checkbox"
                        className="mt-1 h-4 w-4 accent-[#2f5d57]"
                        checked={selectedSet.has(document.id)}
                        onChange={() => toggleDoc(document.id)}
                      />
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-2 font-medium text-[#223332]">
                          <FileText className="h-4 w-4 flex-none text-[#4f7470]" />
                          <span className="truncate">{document.name}</span>
                        </span>
                        <span className="mt-1 block truncate text-xs text-[#7a8683]">
                          {document.fileName} · {formatFileSize(document.sizeBytes)}
                        </span>
                        {document.description ? (
                          <span className="mt-1 block text-xs leading-5 text-[#6a7a77]">
                            {document.description}
                          </span>
                        ) : null}
                      </span>
                    </label>
                  ))}
                  {availableDocs.length > 1 ? (
                    <div className="flex gap-2 pt-1 text-xs">
                      <button
                        type="button"
                        className="font-medium text-[#2f5d57] underline underline-offset-4"
                        onClick={() => setSelectedDocs(availableDocs.map((item) => item.id))}
                      >
                        Select all
                      </button>
                      <button
                        type="button"
                        className="font-medium text-[#7a8683] underline underline-offset-4"
                        onClick={() => setSelectedDocs([])}
                      >
                        Clear
                      </button>
                    </div>
                  ) : null}
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-[#e6e0d8] bg-white p-6">
              <h2 className="font-display text-2xl text-[#223332]">5. Send via</h2>
              <p className="mt-1 text-sm text-[#6a7a77]">
                A secure link to the letter and documents is generated for every dispatch. Email also
                attaches the files when the email provider is configured.
              </p>
              <div className="mt-4 space-y-2">
                {channelCards.map((channel) => {
                  const Icon = channel.icon;
                  const active = channels.includes(channel.value);
                  return (
                    <label
                      key={channel.value}
                      className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border p-3 transition ${
                        active ? "border-[#2f5d57] bg-[#f2f8f6]" : "border-[#e6e0d8] bg-white"
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          className="h-4 w-4 accent-[#2f5d57]"
                          checked={active}
                          onChange={() => toggleChannel(channel.value)}
                        />
                        <Icon className="h-4 w-4 text-[#4f7470]" />
                        <span className="text-sm font-medium text-[#2f3a38]">
                          {CHANNEL_LABELS[channel.value]}
                        </span>
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                          channel.configured
                            ? "bg-[#e7f2ec] text-[#356a56]"
                            : "bg-[#fff4e5] text-[#8a6530]"
                        }`}
                      >
                        {channel.configured ? "Ready" : "Not configured"}
                      </span>
                    </label>
                  );
                })}
              </div>
              {(!config.email || !config.whatsapp || !config.sms) ? (
                <p className="mt-4 flex items-start gap-2 rounded-xl border border-[#f0e1c8] bg-[#fdf8ef] p-3 text-xs leading-5 text-[#7a5a28]">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 flex-none" />
                  Unconfigured channels are not sent automatically. After the pack is created you can
                  send it instantly using pre-filled WhatsApp, SMS and email links from this dashboard.
                </p>
              ) : null}

              <div className="mt-5 space-y-2">
                <Button
                  type="button"
                  className="w-full"
                  onClick={() => void submit(true)}
                  disabled={submitting || loading}
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Sending pack...
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" /> Create &amp; send pack
                    </>
                  )}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  onClick={() => void submit(false)}
                  disabled={submitting || loading}
                >
                  Save as draft
                </Button>
              </div>
            </div>
          </section>
        </div>

        {/* History */}
        <section className="rounded-2xl border border-[#e6e0d8] bg-white p-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl text-[#223332]">Dispatch history</h2>
              <p className="mt-1 text-sm text-[#6a7a77]">
                Every deployment letter and client pack, its secure link, and delivery results.
              </p>
            </div>
            <span className="text-sm text-[#6a7a77]">{dispatches.length} dispatch{dispatches.length === 1 ? "" : "es"}</span>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#eee8e0] text-xs uppercase tracking-wide text-[#8a9693]">
                  <th className="px-2 py-2">Reference</th>
                  <th className="px-2 py-2">Pack</th>
                  <th className="px-2 py-2">Recipient</th>
                  <th className="px-2 py-2">Channels</th>
                  <th className="px-2 py-2">Status</th>
                  <th className="px-2 py-2">Created</th>
                  <th className="px-2 py-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={7} className="px-2 py-8 text-center text-[#7a8683]">
                      <Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin" /> Loading dispatches...
                    </td>
                  </tr>
                ) : dispatches.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-2 py-8 text-center text-[#7a8683]">
                      No packs sent yet. Create the first one above.
                    </td>
                  </tr>
                ) : (
                  dispatches.map((dispatch) => (
                    <tr key={dispatch.id} className="border-b border-[#f2eee9] align-middle last:border-0">
                      <td className="px-2 py-3 font-medium text-[#2f3a38]">{dispatch.reference}</td>
                      <td className="px-2 py-3">
                        <span className="rounded-full bg-[#f1eeea] px-2 py-0.5 text-xs text-[#5b6967]">
                          {AUDIENCE_LABELS[dispatch.audience]}
                        </span>
                      </td>
                      <td className="px-2 py-3">
                        <p className="font-medium text-[#2f3a38]">{dispatch.recipientName}</p>
                        <p className="text-xs text-[#7a8683]">
                          {[dispatch.recipientPhone, dispatch.recipientEmail].filter(Boolean).join(" · ")}
                        </p>
                      </td>
                      <td className="px-2 py-3 text-xs text-[#5b6967]">
                        {dispatch.channels.map((channel) => CHANNEL_LABELS[channel]).join(", ") || "—"}
                      </td>
                      <td className="px-2 py-3">
                        <StatusPill value={dispatch.status} />
                      </td>
                      <td className="px-2 py-3 text-xs text-[#7a8683]">
                        {dispatch.createdAt ? new Date(dispatch.createdAt).toLocaleString() : "—"}
                      </td>
                      <td className="px-2 py-3">
                        <div className="flex justify-end gap-1">
                          <button
                            type="button"
                            title="View"
                            onClick={() => setSelected(dispatch)}
                            className="rounded-lg p-2 text-[#5b6967] hover:bg-[#f1eeea]"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            title="Copy secure link"
                            onClick={() => void copyLink(dispatchLink(dispatch))}
                            className="rounded-lg p-2 text-[#5b6967] hover:bg-[#f1eeea]"
                          >
                            <Copy className="h-4 w-4" />
                          </button>
                          <Link
                            href={`/delivery/${dispatch.accessToken}`}
                            target="_blank"
                            title="Open delivery page"
                            className="rounded-lg p-2 text-[#5b6967] hover:bg-[#f1eeea]"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </Link>
                          <button
                            type="button"
                            title="Delete"
                            onClick={() => void removeDispatch(dispatch)}
                            className="rounded-lg p-2 text-[#a44f4f] hover:bg-[#f9ecec]"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Detail modal */}
      {selected ? (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 p-4">
          <div className="my-8 w-full max-w-3xl rounded-2xl border border-[#e6e0d8] bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8a6530]">
                  {AUDIENCE_LABELS[selected.audience]} pack · {selected.reference}
                </p>
                <h2 className="mt-1 font-display text-2xl text-[#223332]">{selected.subject}</h2>
                <p className="mt-1 text-sm text-[#6a7a77]">
                  {selected.recipientName} · {[selected.recipientPhone, selected.recipientEmail].filter(Boolean).join(" · ")}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg p-2 text-[#6a7a77] hover:bg-[#f1eeea]"
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl border border-[#e6e0d8] bg-[#fcfaf7] px-4 py-3">
              <code className="min-w-0 flex-1 truncate text-xs text-[#42504e]">
                {dispatchLink(selected)}
              </code>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void copyLink(dispatchLink(selected))}
              >
                <Copy className="h-3.5 w-3.5" /> Copy link
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={() => void resend(selected)}
                disabled={resending}
              >
                {resending ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <RefreshCw className="h-3.5 w-3.5" />
                )}
                Resend
              </Button>
            </div>

            {selected.channelResults.length > 0 ? (
              <div className="mt-4 space-y-2">
                {selected.channelResults.map((outcome) => (
                  <div
                    key={`${outcome.channel}-${outcome.at}`}
                    className="rounded-xl border border-[#eee8e0] px-4 py-3 text-sm"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-medium text-[#2f3a38]">
                        {CHANNEL_LABELS[outcome.channel]} · {outcome.provider}
                      </span>
                      <span
                        className={`text-xs font-medium ${
                          outcome.ok
                            ? "text-[#356a56]"
                            : outcome.provider === "none"
                              ? "text-[#8a6530]"
                              : "text-[#a44f4f]"
                        }`}
                      >
                        {outcome.ok ? "Sent" : outcome.provider === "none" ? "Not configured" : "Failed"}
                      </span>
                    </div>
                    {outcome.detail ? (
                      <p className="mt-1 text-xs text-[#6a7a77]">{outcome.detail}</p>
                    ) : null}
                    {outcome.error ? (
                      <p className="mt-1 text-xs text-[#a44f4f]">{outcome.error}</p>
                    ) : null}
                  </div>
                ))}
              </div>
            ) : null}

            <div className="mt-5">
              <h3 className="text-sm font-semibold text-[#2f3a38]">Documents</h3>
              <div className="mt-2 flex flex-wrap gap-2">
                {selected.documents.map((document) => (
                  <span
                    key={document.id}
                    className="inline-flex items-center gap-2 rounded-full border border-[#e6e0d8] bg-[#fcfaf7] px-3 py-1.5 text-xs text-[#42504e]"
                  >
                    <FileText className="h-3.5 w-3.5 text-[#4f7470]" />
                    {document.name} · {formatFileSize(document.sizeBytes)}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-5">
              <h3 className="text-sm font-semibold text-[#2f3a38]">Letter</h3>
              <pre className="mt-2 max-h-[360px] overflow-y-auto whitespace-pre-wrap rounded-xl border border-[#e6e0d8] bg-[#fcfaf7] p-4 font-sans text-sm leading-6 text-[#42504e]">
                {selected.letterBody || "—"}
              </pre>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-[#7a8683]">
                Created {selected.createdAt ? new Date(selected.createdAt).toLocaleString() : "—"}
                {selected.sentAt ? ` · Last sent ${new Date(selected.sentAt).toLocaleString()}` : ""}
                {selected.expiresAt ? ` · Link valid until ${longDate(selected.expiresAt.slice(0, 10))}` : ""}
              </p>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => void removeDispatch(selected)}
                  className="text-[#a44f4f]"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </Button>
                <Button type="button" size="sm" onClick={() => setSelected(null)}>
                  Close
                </Button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </DashboardShell>
  );
}
