"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CheckCircle2, Loader2 } from "lucide-react";

type FormState = "idle" | "submitting" | "success" | "error";

export function ContactForm() {
  const [state, setState] = useState<FormState>("idle");
  const [error, setError] = useState("");
  const [ref, setRef] = useState("");
  const [form, setForm] = useState({ name: "", email: "", phone: "", subject: "", message: "" });

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!form.name || !form.email || !form.message) {
      setError("Please complete the required fields.");
      return;
    }
    setState("submitting");
    try {
      const res = await fetch("/api/public/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Unable to send your message.");
      setRef(data.reference || "");
      setState("success");
      setForm({ name: "", email: "", phone: "", subject: "", message: "" });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setState("error");
    }
  }

  if (state === "success") {
    return (
      <div className="flex min-h-[280px] flex-col items-center justify-center py-10 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#e7f1ee] text-[#3f7a6a]">
          <CheckCircle2 className="h-7 w-7" />
        </div>
        <h3 className="mt-5 font-display text-[1.8rem] text-[#223332]">Message received.</h3>
        <p className="mt-3 max-w-[400px] text-[15px] leading-7 text-[#667472]">Thank you for contacting Beryl. We&rsquo;ll get back to you soon.</p>
        {ref && <p className="mt-4 rounded-full bg-[#f4f1ec] px-4 py-2 text-sm text-[#556564]">Reference: <span className="font-semibold text-[#31403e]">{ref}</span></p>}
        <Button variant="outline" className="mt-7" onClick={() => setState("idle")}>Send another message</Button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <Field label="Full name" required><Input name="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your full name" required /></Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Email address" required><Input type="email" name="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" required /></Field>
        <Field label="Phone number"><Input type="tel" name="phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="0903 390 5066" /></Field>
      </div>
      <Field label="Subject"><Input name="subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="How can we help?" /></Field>
      <Field label="Message" required><Textarea name="message" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Tell us a bit more about what you need." className="min-h-[160px]" required /></Field>
      {error && <p className="text-sm text-[#b34b4b]" role="alert">{error}</p>}
      <p className="text-xs leading-6 text-[#7a8683]">Your details are stored privately for Beryl Technology Ltd. to review.</p>
      <Button type="submit" size="lg" disabled={state === "submitting"} className="w-full sm:w-auto">
        {state === "submitting" ? <><Loader2 className="h-4 w-4 animate-spin" /> Sending...</> : "Send message"}
      </Button>
    </form>
  );
}

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <Label>{label} {required && <span className="text-[#b06a5a]">*</span>}</Label>
      {children}
    </div>
  );
}
