"use client";
import { DashboardShell } from "@/components/dashboard/shell";
import { Badge } from "@/components/ui/badge";

const roles = [
  { name: "Super Administrator", key: "super_admin", desc: "Complete system access. Manage all users, settings, modules, and audit logs." },
  { name: "Administrator", key: "admin", desc: "Manage business operations, recruitment, employees, clients, and reports." },
  { name: "Recruitment Manager", key: "recruitment_manager", desc: "Manage job listings, applications, shortlisting, interviews, and recruitment workflows." },
  { name: "HR Manager", key: "hr_manager", desc: "Manage employees, onboarding, documents, attendance, leave, performance, and exits." },
  { name: "Recruitment Officer", key: "recruitment_officer", desc: "Access assigned applications, contact candidates, update progress, schedule interviews." },
  { name: "Client / Organisation", key: "client", desc: "Submit staffing requests, view assigned requests, review candidates where authorised, monitor placements." },
  { name: "Employee", key: "employee", desc: "Access personal profile, employment info, documents, leave requests, tasks, and notifications." },
];

export default function Page() {
  return (
    <DashboardShell title="User Management" description="Manage user accounts and role-based access. When Supabase Auth is configured, users are managed through Supabase with role assignments stored in the user_roles table.">
      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-2xl border border-[#e6e0d8] bg-white p-6">
          <h2 className="text-lg font-semibold text-[#243332]">Users</h2>
          <p className="mt-2 text-sm leading-7 text-[#667472]">Connect Supabase to enable live user management (invite, assign roles, activate/deactivate). The schema and RLS policies are already prepared in <code className="rounded bg-[#f5f2ef] px-1.5 py-0.5 text-xs">database/migrations/</code>.</p>
          <div className="mt-6 rounded-xl border border-dashed border-[#d8d2ca] bg-[#faf8f5] p-8 text-center">
            <p className="font-medium text-[#31403e]">Supabase auth not configured</p>
            <p className="mt-2 text-sm text-[#6a7a77]">Set <code className="rounded bg-[#f0ece7] px-1.5 py-0.5 text-xs">NEXT_PUBLIC_SUPABASE_URL</code> and keys in <code className="rounded bg-[#f0ece7] px-1.5 py-0.5 text-xs">.env.local</code> to activate authentication and user management.</p>
            <p className="mt-4 text-sm text-[#6a7a77]">Admin pages remain accessible in local demo mode for development.</p>
          </div>
        </div>
        <div className="rounded-2xl border border-[#e6e0d8] bg-white p-6">
          <h2 className="text-lg font-semibold text-[#243332]">Role definitions</h2>
          <p className="mt-2 text-sm text-[#667472]">Built-in roles and their access scope.</p>
          <div className="mt-5 space-y-4">
            {roles.map((r) => (
              <div key={r.key} className="border-b border-[#eee8e0] pb-4 last:border-0 last:pb-0">
                <div className="flex items-center gap-2">
                  <p className="font-medium text-[#2f3a38]">{r.name}</p>
                  <Badge className="text-[10px]">{r.key}</Badge>
                </div>
                <p className="mt-1 text-sm leading-6 text-[#6a7a77]">{r.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
