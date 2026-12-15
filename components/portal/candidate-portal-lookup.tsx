"use client";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StatusPill } from "@/components/dashboard/admin-collection-page";

export function CandidatePortalLookup({ initialEmail = "", locked = false }: { initialEmail?: string; locked?: boolean }) {
  const [email, setEmail] = useState(initialEmail);
  const [items, setItems] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  async function runLookup(targetEmail: string) {
    setLoading(true); setSearched(true);
    try {
      const res = await fetch(`/api/portal/candidate/applications?email=${encodeURIComponent(targetEmail)}`, { cache: "no-store" });
      const data = await res.json();
      setItems((data.items || []) as Record<string, unknown>[]);
    } finally { setLoading(false); }
  }

  useEffect(() => {
    if (!initialEmail) return;
    let cancelled = false;
    (async () => {
      setLoading(true); setSearched(true);
      try {
        const res = await fetch(`/api/portal/candidate/applications?email=${encodeURIComponent(initialEmail)}`, { cache: "no-store" });
        const data = await res.json();
        if (!cancelled) setItems((data.items || []) as Record<string, unknown>[]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [initialEmail]);

  async function search(e: React.FormEvent) {
    e.preventDefault();
    await runLookup(email);
  }

  return (
    <div className="rounded-2xl border border-[#e6e0d8] bg-white p-6">
      <h2 className="text-lg font-semibold text-[#243332]">Your applications &amp; registrations</h2>
      <p className="mt-1 text-sm text-[#6a7a77]">Track job application and staff registration status updates.</p>
      <form onSubmit={search} className="mt-5 flex flex-col gap-3 sm:flex-row">
        <Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="max-w-md" disabled={locked} />
        <Button type="submit" disabled={loading}>{loading ? "Loading..." : "View applications"}</Button>
      </form>
      <div className="mt-5 space-y-3">
        {searched && items.length === 0 && !loading && <p className="py-4 text-sm text-[#7a8683]">No applications or staff registrations found for this email.</p>}
        {items.map((r) => {
          const isRegistration = r.recordType === "staff_registration";
          const rawRoles = r.staffCategories ?? r.staff_categories;
          const roles = Array.isArray(rawRoles) ? rawRoles.map(String).join(", ") : "";
          const title = isRegistration
            ? `Staff registration${roles ? ` · ${roles}` : ""}`
            : String(r.position || "Job application");
          return (
            <div key={String(r.id || r.reference)} className="flex items-center justify-between gap-4 rounded-xl border border-[#eee8e0] px-4 py-3">
              <div className="min-w-0">
                <p className="truncate font-medium text-[#2f3a38]">{title}</p>
                <p className="truncate text-xs text-[#7a8683]">{String(r.full_name || r.fullName || "")} · {String(r.reference || "")} · {String(r.createdAt || r.created_at || "").slice(0,10)}</p>
              </div>
              <StatusPill value={String(r.status || (isRegistration ? "submitted" : "new_application"))} />
            </div>
          );
        })}
      </div>
    </div>
  );
}
