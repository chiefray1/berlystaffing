"use client";

import { useCallback, useEffect, useState } from "react";
import { DashboardShell } from "@/components/dashboard/shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { StatusPill } from "@/components/dashboard/admin-collection-page";
import { Loader2, Mail, MessageSquare, Send, Sparkles } from "lucide-react";

type AnyRecord = Record<string, unknown>;
type Config = { email: { configured: boolean }; whatsapp: { configured: boolean }; ai: { configured: boolean } };

const selectClass = "flex h-11 w-full rounded-xl border border-[#d9d3ca] bg-white px-3 text-sm text-[#2f3a38] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9fc0b8]";

export default function Page() {
  const [items, setItems] = useState<AnyRecord[]>([]);
  const [config, setConfig] = useState<Config | null>(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [form, setForm] = useState({ channel: "email", recipient: "", subject: "", message: "" });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [logsRes, configRes, aiRes] = await Promise.all([
        fetch("/api/admin/communications", { cache: "no-store" }),
        fetch("/api/admin/communications/send", { cache: "no-store" }),
        fetch("/api/admin/ai/draft", { cache: "no-store" }),
      ]);
      const logs = await logsRes.json();
      const cfg = await configRes.json();
      const ai = await aiRes.json();
      setItems(logs.items || []);
      setConfig({ email: cfg.email, whatsapp: cfg.whatsapp, ai: { configured: Boolean(ai.configured) } });
    } catch {
      setError("Could not load communications.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void (async () => { await load(); })(); }, [load]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    setSending(true);
    setError("");
    setSuccess("");
    try {
      const res = await fetch("/api/admin/communications/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "Message could not be sent.");
      setSuccess(`Message sent via ${data.provider}.`);
      setForm({ ...form, recipient: "", subject: "", message: "" });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Message could not be sent.");
    } finally {
      setSending(false);
    }
  }

  async function draft() {
    if (!form.message.trim()) return;
    setSending(true);
    setError("");
    try {
      const res = await fetch("/api/admin/ai/draft", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "draft", prompt: form.message }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "AI draft failed.");
      setForm({ ...form, message: data.text || form.message });
    } catch (err) {
      setError(err instanceof Error ? err.message : "AI draft failed.");
    } finally {
      setSending(false);
    }
  }

  return (
    <DashboardShell title="Communications" description="Send email and WhatsApp messages, and keep an auditable log of client and candidate contact.">
      <div className="space-y-6">
        {error && <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}
        {success && <div className="rounded-2xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">{success}</div>}

        <div className="grid gap-6 xl:grid-cols-[1fr_1.2fr]">
          <form onSubmit={send} className="rounded-2xl border border-[#e6e0d8] bg-white p-6">
            <div className="flex items-center gap-2">
              <Send className="h-5 w-5 text-[#2f5d57]" />
              <h2 className="text-lg font-semibold text-[#243332]">Compose message</h2>
            </div>

            <div className="mt-4 flex flex-wrap gap-2 text-xs">
              <span className={`rounded-full px-3 py-1 ${config?.email.configured ? "bg-green-50 text-green-700" : "bg-amber-50 text-amber-800"}`}>
                <Mail className="mr-1 inline h-3 w-3" /> Email {config?.email.configured ? "ready" : "not configured"}
              </span>
              <span className={`rounded-full px-3 py-1 ${config?.whatsapp.configured ? "bg-green-50 text-green-700" : "bg-amber-50 text-amber-800"}`}>
                <MessageSquare className="mr-1 inline h-3 w-3" /> WhatsApp {config?.whatsapp.configured ? "ready" : "not configured"}
              </span>
              <span className={`rounded-full px-3 py-1 ${config?.ai.configured ? "bg-green-50 text-green-700" : "bg-amber-50 text-amber-800"}`}>
                <Sparkles className="mr-1 inline h-3 w-3" /> AI {config?.ai.configured ? "ready" : "not configured"}
              </span>
            </div>

            <div className="mt-5 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="channel">Channel</Label>
                <select id="channel" className={selectClass} value={form.channel} onChange={(e) => setForm({ ...form, channel: e.target.value })}>
                  <option value="email">Email</option>
                  <option value="whatsapp">WhatsApp</option>
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="recipient">{form.channel === "email" ? "Email address" : "WhatsApp number"}</Label>
                <Input id="recipient" required value={form.recipient} onChange={(e) => setForm({ ...form, recipient: e.target.value })} placeholder={form.channel === "email" ? "name@example.com" : "2348012345678"} />
              </div>
              {form.channel === "email" && (
                <div className="space-y-2">
                  <Label htmlFor="subject">Subject</Label>
                  <Input id="subject" required value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
                </div>
              )}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-3">
                  <Label htmlFor="message">Message</Label>
                  {config?.ai.configured && (
                    <Button type="button" variant="ghost" size="sm" onClick={() => void draft()} disabled={sending}>
                      <Sparkles className="h-3.5 w-3.5" /> Draft with AI
                    </Button>
                  )}
                </div>
                <Textarea id="message" required value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="min-h-[160px]" />
              </div>
              <Button type="submit" disabled={sending} className="w-full">
                {sending ? <><Loader2 className="h-4 w-4 animate-spin" /> Sending...</> : "Send message"}
              </Button>
            </div>
          </form>

          <div className="rounded-2xl border border-[#e6e0d8] bg-white p-6">
            <h2 className="text-lg font-semibold text-[#243332]">Communication log</h2>
            <p className="mt-1 text-sm text-[#6a7a77]">Every send attempt is logged with its delivery status.</p>
            <div className="mt-4 space-y-3">
              {loading ? (
                <div className="py-10 text-center text-sm text-[#7a8683]"><Loader2 className="mx-auto mb-2 h-4 w-4 animate-spin" /> Loading...</div>
              ) : items.length === 0 ? (
                <p className="py-8 text-center text-sm text-[#7a8683]">No messages logged yet.</p>
              ) : items.slice(0, 40).map((c) => (
                <div key={String(c.id)} className="rounded-xl border border-[#eee8e0] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-medium text-[#2f3a38]">{String(c.subject || c.recipient || "Message")}</p>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] uppercase tracking-wide text-[#8a9693]">{String(c.channel || "")}</span>
                      <StatusPill value={String(c.status || "logged")} />
                    </div>
                  </div>
                  <p className="mt-1 text-xs text-[#7a8683]">{String(c.recipient || "")} · {c.date ? new Date(String(c.date)).toLocaleString() : ""}</p>
                  <p className="mt-2 line-clamp-3 text-sm text-[#5f6d6a]">{String(c.message || "")}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
