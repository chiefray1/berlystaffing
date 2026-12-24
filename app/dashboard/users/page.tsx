"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { DashboardShell } from "@/components/dashboard/shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, UserPlus, ShieldCheck, UserX, UserCheck } from "lucide-react";

type UserRow = {
  id: string;
  fullName: string | null;
  email: string | null;
  phone: string | null;
  isActive: boolean;
  createdAt: string | null;
  roles: string[];
};

const ROLE_OPTIONS = [
  { key: "super_admin", name: "Super Administrator" },
  { key: "admin", name: "Administrator" },
  { key: "recruitment_manager", name: "Recruitment Manager" },
  { key: "hr_manager", name: "HR Manager" },
  { key: "recruitment_officer", name: "Recruitment Officer" },
  { key: "manager", name: "Manager (Field Operations)" },
  { key: "client", name: "Client / Organisation" },
  { key: "employee", name: "Employee / Candidate" },
];

const selectClass = "flex h-11 w-full rounded-xl border border-[#d9d3ca] bg-white px-3 text-sm text-[#2f3a38] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9fc0b8]";

export default function Page() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [configured, setConfigured] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ fullName: "", email: "", password: "", role: "recruitment_officer" });

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/users", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not load users.");
      setUsers(data.users || []);
      setConfigured(data.configured !== false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load users.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void (async () => { await load(); })(); }, [load]);

  async function createUser(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not create user.");
      setForm({ fullName: "", email: "", password: "", role: "recruitment_officer" });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create user.");
    } finally {
      setSaving(false);
    }
  }

  async function updateUser(userId: string, payload: Record<string, unknown>) {
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, ...payload }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not update user.");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update user.");
    } finally {
      setSaving(false);
    }
  }

  const stats = useMemo(() => ({
    total: users.length,
    active: users.filter((u) => u.isActive).length,
    admins: users.filter((u) => u.roles.some((r) => ["super_admin", "admin"].includes(r))).length,
  }), [users]);

  return (
    <DashboardShell title="User Management" description="Invite team members, assign roles, and control access. Roles are enforced server-side on every API request.">
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            { label: "Users", value: stats.total },
            { label: "Active", value: stats.active },
            { label: "Administrators", value: stats.admins },
          ].map((s) => (
            <div key={s.label} className="rounded-2xl border border-[#e6e0d8] bg-white p-5">
              <p className="text-sm text-[#6a7a77]">{s.label}</p>
              <p className="mt-1 font-display text-3xl text-[#223332]">{s.value}</p>
            </div>
          ))}
        </div>

        {error && <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}
        {!configured && (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            Supabase is not configured, so live user management is unavailable.
          </div>
        )}

        <div className="grid gap-6 xl:grid-cols-[1fr_1.4fr]">
          <form onSubmit={createUser} className="rounded-2xl border border-[#e6e0d8] bg-white p-6">
            <div className="flex items-center gap-2">
              <UserPlus className="h-5 w-5 text-[#2f5d57]" />
              <h2 className="text-lg font-semibold text-[#243332]">Add a user</h2>
            </div>
            <p className="mt-1 text-sm text-[#6a7a77]">Creates a confirmed account with the selected role.</p>
            <div className="mt-5 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="fullName">Full name</Label>
                <Input id="fullName" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} placeholder="e.g. Ada Okafor" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="name@beryl..." />
              </div>
              <div className="space-y-2">
                <Label htmlFor="role">Role</Label>
                <select id="role" className={selectClass} value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                  {ROLE_OPTIONS.map((r) => <option key={r.key} value={r.key}>{r.name}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Temporary password</Label>
                <Input id="password" type="text" minLength={8} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Minimum 8 characters" />
                <p className="text-xs text-[#7a8683]">Share this with the user; they can change it via “Forgot password”.</p>
              </div>
              <Button type="submit" disabled={saving} className="w-full">
                {saving ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving...</> : "Create user"}
              </Button>
            </div>
          </form>

          <div className="rounded-2xl border border-[#e6e0d8] bg-white p-6">
            <h2 className="text-lg font-semibold text-[#243332]">Team & access</h2>
            <p className="mt-1 text-sm text-[#6a7a77]">Change roles or deactivate accounts instantly.</p>

            <div className="mt-5 space-y-3">
              {loading ? (
                <div className="flex items-center justify-center py-10 text-[#7a8683]"><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading users...</div>
              ) : users.length === 0 ? (
                <p className="py-8 text-center text-sm text-[#7a8683]">No users yet.</p>
              ) : users.map((u) => (
                <div key={u.id} className="rounded-xl border border-[#eee8e0] p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-medium text-[#2f3a38]">{u.fullName || u.email || "User"}</p>
                      <p className="truncate text-xs text-[#7a8683]">{u.email}</p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {u.roles.length ? u.roles.map((r) => <Badge key={r} className="text-[10px]">{r}</Badge>) : <Badge className="text-[10px]">no role</Badge>}
                        {!u.isActive && <Badge className="bg-red-50 text-[10px] text-red-700">inactive</Badge>}
                      </div>
                    </div>
                    <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center">
                      <select
                        className="h-9 rounded-lg border border-[#d9d3ca] bg-white px-2 text-xs text-[#2f3a38]"
                        value=""
                        onChange={(e) => { if (e.target.value) void updateUser(u.id, { role: e.target.value, mode: "add" }); }}
                      >
                        <option value="">Add role…</option>
                        {ROLE_OPTIONS.map((r) => <option key={r.key} value={r.key}>{r.name}</option>)}
                      </select>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={saving}
                        onClick={() => void updateUser(u.id, { isActive: !u.isActive })}
                      >
                        {u.isActive ? <><UserX className="h-3.5 w-3.5" /> Deactivate</> : <><UserCheck className="h-3.5 w-3.5" /> Activate</>}
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#e6e0d8] bg-white p-6">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-[#2f5d57]" />
            <h2 className="text-lg font-semibold text-[#243332]">Role definitions</h2>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {ROLE_OPTIONS.map((r) => (
              <div key={r.key} className="rounded-xl bg-[#faf8f5] p-4">
                <div className="flex items-center gap-2">
                  <p className="font-medium text-[#2f3a38]">{r.name}</p>
                  <Badge className="text-[10px]">{r.key}</Badge>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
