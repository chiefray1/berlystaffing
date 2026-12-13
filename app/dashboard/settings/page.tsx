"use client";
import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/dashboard/shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Save, Loader2 } from "lucide-react";

type Settings = Record<string, string>;
type Integrations = {
  email: boolean;
  whatsapp: boolean;
  ai: boolean;
  pdf: boolean;
};

const defaults: Settings = {
  companyName: "Beryl Technology Ltd.",
  tagline: "Human capital development",
  phone: "0903 390 5066",
  email: "beryldomestics@gmail.com",
  website: "https://beryl-home-and-careers.lovable.app",
  address: "Nigeria",
  timezone: "Africa/Lagos",
  currency: "NGN",
  recruitmentStages: "New Application, Initial Screening, Under Review, Shortlisted, Interview Scheduled, Interview Completed, Assessment, Reference Verification, Background Verification, Selected, Offer Sent, Offer Accepted, Onboarding, Hired, Rejected, Withdrawn",
  leaveTypes: "Annual leave, Sick leave, Casual leave, Maternity leave, Paternity leave, Unpaid leave",
  notificationEmail: "beryldomestics@gmail.com",
  whatsappEnabled: "false",
  aiEnabled: "false",
  aiProvider: "",
  aiModel: "",
  contractTemplate: "Standard Beryl employment contract template (configure in production).",
};

export default function Page() {
  const [settings, setSettings] = useState<Settings>(defaults);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [integrations, setIntegrations] = useState<Integrations | null>(null);

  useEffect(() => { (async () => {
    try {
      const res = await fetch("/api/admin/settings", { cache: "no-store" });
      const data = await res.json();
      if (data?.settings) setSettings({ ...defaults, ...data.settings });
    } finally { setLoading(false); }
    try {
      const [comms, ai, pdf] = await Promise.all([
        fetch("/api/admin/communications/send", { cache: "no-store" }).then((r) => r.json()),
        fetch("/api/admin/ai/draft", { cache: "no-store" }).then((r) => r.json()),
        fetch("/api/admin/pdf", { cache: "no-store" }).then((r) => r.json()),
      ]);
      setIntegrations({
        email: Boolean(comms?.email?.configured),
        whatsapp: Boolean(comms?.whatsapp?.configured),
        ai: Boolean(ai?.configured),
        pdf: Boolean(pdf?.configured),
      });
    } catch {
      setIntegrations({ email: false, whatsapp: false, ai: false, pdf: false });
    }
  })(); }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true); setSaved(false);
    await fetch("/api/admin/settings", { method: "POST", headers: {"Content-Type":"application/json"}, body: JSON.stringify({ settings }) });
    setSaving(false); setSaved(true);
    setTimeout(()=>setSaved(false), 2500);
  }

  function set(key: string, value: string) { setSettings((s) => ({ ...s, [key]: value })); }

  return (
    <DashboardShell title="Settings" description="Configure company information, recruitment workflows, notifications, and integrations.">
      {loading ? <div className="rounded-2xl border border-[#e6e0d8] bg-white p-10 text-center text-[#7a8683]">Loading settings...</div> : (
        <form onSubmit={save} className="space-y-6">
          <Section title="Company information" subtitle="These details appear across the platform and communications.">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Company name"><Input value={settings.companyName} onChange={e=>set("companyName", e.target.value)} /></Field>
              <Field label="Tagline"><Input value={settings.tagline} onChange={e=>set("tagline", e.target.value)} /></Field>
              <Field label="Phone"><Input value={settings.phone} onChange={e=>set("phone", e.target.value)} /></Field>
              <Field label="Email"><Input type="email" value={settings.email} onChange={e=>set("email", e.target.value)} /></Field>
              <Field label="Website"><Input value={settings.website} onChange={e=>set("website", e.target.value)} /></Field>
              <Field label="Address / location"><Input value={settings.address} onChange={e=>set("address", e.target.value)} /></Field>
            </div>
          </Section>

          <Section title="Regional & business defaults" subtitle="Default operational settings for the platform.">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Timezone"><Input value={settings.timezone} onChange={e=>set("timezone", e.target.value)} /></Field>
              <Field label="Currency"><Input value={settings.currency} onChange={e=>set("currency", e.target.value)} /></Field>
            </div>
          </Section>

          <Section title="Recruitment & HR configuration" subtitle="Configurable workflow stages and policies.">
            <div className="grid gap-5">
              <Field label="Recruitment pipeline stages (comma-separated)"><Textarea value={settings.recruitmentStages} onChange={e=>set("recruitmentStages", e.target.value)} /></Field>
              <Field label="Leave types (comma-separated)"><Textarea value={settings.leaveTypes} onChange={e=>set("leaveTypes", e.target.value)} className="min-h-[90px]" /></Field>
              <Field label="Default contract template / notes"><Textarea value={settings.contractTemplate} onChange={e=>set("contractTemplate", e.target.value)} /></Field>
            </div>
          </Section>

          <Section title="Notifications & integrations" subtitle="Configure providers via environment variables. This panel stores platform preferences.">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Notification email recipient"><Input type="email" value={settings.notificationEmail} onChange={e=>set("notificationEmail", e.target.value)} /></Field>
              <Field label="WhatsApp integration enabled">
                <select value={settings.whatsappEnabled} onChange={e=>set("whatsappEnabled", e.target.value)} className="flex h-11 w-full rounded-xl border border-[#d9d3ca] bg-white px-4 py-2 text-sm">
                  <option value="false">No (configure WHATSAPP_* env vars)</option>
                  <option value="true">Yes (requires env vars)</option>
                </select>
              </Field>
              <Field label="Email provider"><Input value="Resend (configure RESEND_API_KEY)" readOnly className="bg-[#faf8f5] text-[#6a7a77]" /></Field>
              <Field label="WhatsApp provider"><Input value="WhatsApp Business Cloud API (configure env vars)" readOnly className="bg-[#faf8f5] text-[#6a7a77]" /></Field>
            </div>
            <p className="mt-4 text-xs leading-6 text-[#7a8683]">Secrets are never stored in the browser. Set <code className="rounded bg-[#f5f2ef] px-1">RESEND_API_KEY</code>, <code className="rounded bg-[#f5f2ef] px-1">WHATSAPP_ACCESS_TOKEN</code>, etc. in environment variables.</p>
          </Section>

          <Section title="AI features (optional)" subtitle="AI assists human decision-making only. No automated final employment decisions.">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="AI enabled">
                <select value={settings.aiEnabled} onChange={e=>set("aiEnabled", e.target.value)} className="flex h-11 w-full rounded-xl border border-[#d9d3ca] bg-white px-4 py-2 text-sm">
                  <option value="false">Disabled</option>
                  <option value="true">Enabled (requires provider config)</option>
                </select>
              </Field>
              <Field label="AI provider"><Input value={settings.aiProvider} onChange={e=>set("aiProvider", e.target.value)} placeholder="e.g. openai, anthropic" /></Field>
              <Field label="AI model"><Input value={settings.aiModel} onChange={e=>set("aiModel", e.target.value)} placeholder="Configured via env/setting" /></Field>
            </div>
          </Section>

          <Section title="Provider status" subtitle="Live configuration check from the server. Secrets stay in environment variables.">
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {[
                { label: "Email (Resend)", ready: integrations?.email, hint: "RESEND_API_KEY / EMAIL_FROM" },
                { label: "WhatsApp Cloud API", ready: integrations?.whatsapp, hint: "WHATSAPP_ACCESS_TOKEN / WHATSAPP_PHONE_NUMBER_ID" },
                { label: "AI drafting", ready: integrations?.ai, hint: "AI_API_KEY / AI_MODEL" },
                { label: "PDF rendering", ready: integrations?.pdf, hint: "PDFSHIFT_API_KEY or PDF_API_URL" },
              ].map((item) => (
                <div key={item.label} className="rounded-xl border border-[#eee8e0] p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium text-[#31403e]">{item.label}</p>
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${item.ready ? "bg-green-50 text-green-700" : "bg-amber-50 text-amber-800"}`}>
                      {integrations == null ? "checking" : item.ready ? "ready" : "not configured"}
                    </span>
                  </div>
                  <p className="mt-2 break-words text-[11px] leading-5 text-[#8a9693]">{item.hint}</p>
                </div>
              ))}
            </div>
            <p className="mt-4 text-xs leading-6 text-[#7a8683]">Payslips, contracts, and reports can always be printed or saved as PDF from the browser, even when server-side PDF rendering is not configured.</p>
          </Section>

          <div className="flex items-center gap-4">
            <Button type="submit" disabled={saving}>{saving ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving...</> : <><Save className="h-4 w-4" /> Save settings</>}</Button>
            {saved && <span className="text-sm text-[#3f7a63]">Settings saved.</span>}
          </div>
        </form>
      )}
    </DashboardShell>
  );
}

function Section({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-[#e6e0d8] bg-white p-6">
      <h2 className="text-lg font-semibold text-[#243332]">{title}</h2>
      {subtitle && <p className="mt-1 text-sm text-[#6a7a77]">{subtitle}</p>}
      <div className="mt-5">{children}</div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="space-y-2"><Label>{label}</Label>{children}</div>;
}
