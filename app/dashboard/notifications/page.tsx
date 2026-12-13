"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { DashboardShell } from "@/components/dashboard/shell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Bell, CheckCheck, Loader2 } from "lucide-react";

type NotificationRow = {
  id: string;
  title?: string;
  message?: string;
  type?: string;
  link?: string;
  status?: string;
  createdAt?: string;
  created_at?: string;
};

export default function Page() {
  const [items, setItems] = useState<NotificationRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/notifications", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not load notifications.");
      setItems(data.items || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load notifications.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void (async () => { await load(); })(); }, [load]);

  async function markRead(id: string) {
    setBusy(true);
    try {
      await fetch("/api/admin/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: "read" }),
      });
      setItems((prev) => prev.map((n) => (n.id === id ? { ...n, status: "read" } : n)));
    } finally {
      setBusy(false);
    }
  }

  async function markAllRead() {
    setBusy(true);
    try {
      await Promise.all(
        items.filter((n) => n.status !== "read").map((n) =>
          fetch("/api/admin/notifications", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id: n.id, status: "read" }),
          }),
        ),
      );
      await load();
    } finally {
      setBusy(false);
    }
  }

  const unread = useMemo(() => items.filter((n) => n.status !== "read").length, [items]);

  return (
    <DashboardShell
      title="Notifications"
      description="In-app alerts for new applications, staffing requests, enquiries, and operational updates."
      actions={<Button variant="outline" size="sm" onClick={() => void markAllRead()} disabled={busy || unread === 0}><CheckCheck className="h-4 w-4" /> Mark all read</Button>}
    >
      <div className="space-y-4">
        {error && <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}

        <div className="rounded-2xl border border-[#e6e0d8] bg-white p-5">
          <div className="flex items-center gap-2 text-sm text-[#5f6d6a]">
            <Bell className="h-4 w-4 text-[#2f5d57]" />
            <span>{unread} unread of {items.length} notifications</span>
          </div>
        </div>

        {loading ? (
          <div className="rounded-2xl border border-[#e6e0d8] bg-white p-10 text-center text-[#7a8683]"><Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin" /> Loading notifications...</div>
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-[#e6e0d8] bg-white p-10 text-center text-[#7a8683]">No notifications yet.</div>
        ) : (
          <div className="space-y-3">
            {items.map((n) => {
              const date = n.createdAt || n.created_at;
              return (
                <div key={n.id} className={`rounded-2xl border p-5 ${n.status === "read" ? "border-[#e6e0d8] bg-white" : "border-[#cfe0da] bg-[#f7fbf9]"}`}>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-medium text-[#2f3a38]">{n.title || "Notification"}</p>
                        {n.status !== "read" && <Badge className="text-[10px]">new</Badge>}
                        {n.type && <Badge className="text-[10px]">{n.type}</Badge>}
                      </div>
                      <p className="mt-1 text-sm leading-6 text-[#5f6d6a]">{n.message}</p>
                      <p className="mt-1 text-xs text-[#8a9693]">{date ? new Date(date).toLocaleString() : ""}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {n.link && <Button asChild size="sm" variant="outline"><Link href={n.link}>Open</Link></Button>}
                      {n.status !== "read" && <Button size="sm" variant="ghost" onClick={() => void markRead(n.id)} disabled={busy}>Mark read</Button>}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
