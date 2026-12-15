"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StatusPill } from "@/components/dashboard/admin-collection-page";

export function ClientPortalLookup() {
  const [email, setEmail] = useState("");
  const [items, setItems] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  async function search(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true); setSearched(true);
    try {
      const res = await fetch(`/api/portal/client/requests?email=${encodeURIComponent(email)}`, { cache: "no-store" });
      const data = await res.json();
      setItems((data.items || []) as Record<string, unknown>[]);
    } finally { setLoading(false); }
  }

  return (
    <div className="rounded-2xl border border-[#e6e0d8] bg-white p-6">
      <h2 className="text-lg font-semibold text-[#243332]">Find your requests</h2>
      <p className="mt-1 text-sm text-[#6a7a77]">Enter the email address you used when submitting a staffing request or client registration.</p>
      <form onSubmit={search} className="mt-5 flex flex-col gap-3 sm:flex-row">
        <Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="max-w-md" />
        <Button type="submit" disabled={loading}>{loading ? "Searching..." : "View requests"}</Button>
      </form>
      <div className="mt-5 space-y-3">
        {searched && items.length === 0 && !loading && <p className="py-4 text-sm text-[#7a8683]">No requests found for this email.</p>}
        {items.map((r) => {
          const isRegistration = r.recordType === "client_registration";
          const services = Array.isArray(r.services) ? (r.services as unknown[]).map(String).join(", ") : "";
          const title = isRegistration
            ? `Client registration${services ? ` · ${services}` : ""}`
            : String(r.position_needed || r.position || "Staffing request");
          return (
            <div key={String(r.id || r.reference)} className="flex items-center justify-between gap-4 rounded-xl border border-[#eee8e0] px-4 py-3">
              <div className="min-w-0">
                <p className="truncate font-medium text-[#2f3a38]">{title}</p>
                <p className="truncate text-xs text-[#7a8683]">{String(r.full_name || r.fullName || "")} · {String(r.reference || "")} · {String(r.createdAt || r.created_at || "").slice(0,10)}</p>
              </div>
              <StatusPill value={String(r.status || (isRegistration ? "submitted" : "request_received"))} />
            </div>
          );
        })}
      </div>
    </div>
  );
}
