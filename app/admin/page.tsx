import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  BadgeCheck,
  BarChart3,
  Bell,
  Briefcase,
  Building2,
  CalendarClock,
  CheckSquare,
  ClipboardCheck,
  ClipboardList,
  Clock3,
  DoorOpen,
  FileSignature,
  FileStack,
  FileText,
  FolderOpen,
  Globe,
  GraduationCap,
  Inbox,
  LayoutDashboard,
  MapPin,
  MapPinned,
  MessageSquare,
  ScrollText,
  Send,
  Settings,
  Shield,
  Star,
  Target,
  UserCheck,
  UserCog,
  UserPlus,
  UserRoundCog,
  Users,
  Wallet,
} from "lucide-react";
import { DashboardShell } from "@/components/dashboard/shell";
import { StatusPill } from "@/components/dashboard/admin-collection-page";
import { getSessionProfile, isAdminRole } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/supabase/admin";
import { getDashboardStats } from "@/lib/services/dashboard-data";

export const metadata: Metadata = { title: "Admin Console" };
export const dynamic = "force-dynamic";

type ModuleItem = {
  title: string;
  href: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
};

const moduleGroups: { label: string; blurb: string; modules: ModuleItem[] }[] = [
  {
    label: "Recruitment & ATS",
    blurb: "Jobs, applications, candidates, interviews, and matching.",
    modules: [
      { title: "Recruitment (ATS)", href: "/dashboard/recruitment", description: "Review applications, screen candidates, and move hires through the pipeline.", icon: UserCheck },
      { title: "Job Management", href: "/dashboard/jobs", description: "Create and publish job openings and control what appears on the public site.", icon: Briefcase },
      { title: "Candidates", href: "/dashboard/candidates", description: "The full candidate database with skills, experience, and availability.", icon: Users },
      { title: "Interviews", href: "/dashboard/interviews", description: "Schedule interviews, record outcomes, and keep candidates informed.", icon: CalendarClock },
      { title: "Candidate Matching", href: "/dashboard/matching", description: "Match candidates to staffing requests and open roles.", icon: Target },
    ],
  },
  {
    label: "Clients, staff & registrations",
    blurb: "Registrations, staffing requests, clients, and deployments.",
    modules: [
      { title: "Client Registrations", href: "/dashboard/client-registrations", description: "Client Registration Form submissions completed after accepting the Client SOP. Review, set status, and keep official notes.", icon: FileSignature },
      { title: "Staff Registrations", href: "/dashboard/staff-registrations", description: "Staff Registration Form submissions. Review applicants, update status, and add them to the candidate database.", icon: UserPlus },
      { title: "Staffing Requests", href: "/dashboard/staffing-requests", description: "Track client requests from enquiry through candidate search to placement.", icon: FileText },
      { title: "Clients", href: "/dashboard/clients", description: "Manage household and corporate client accounts and contacts.", icon: Building2 },
      { title: "Client Allocations", href: "/dashboard/client-allocations", description: "Allocate employees to client accounts so clients can manage their allocated staff from the client dashboard.", icon: Users },
      { title: "Client Feedback", href: "/dashboard/client-feedback", description: "Review feedback and complaints sent by clients to the superadmin and reply with status updates.", icon: MessageSquare },
      { title: "Deployments", href: "/dashboard/deployments", description: "Monitor active placements and deployments across client sites.", icon: MapPin },
      { title: "Deployment Letters", href: "/dashboard/deployment-letters", description: "Send deployment letters and engagement packs with related documents via email, WhatsApp and SMS.", icon: Send },
      { title: "Document Library", href: "/dashboard/document-library", description: "Manage the private client and staff document packs attached to dispatches.", icon: FolderOpen },
    ],
  },
  {
    label: "Field operations",
    blurb: "Manager accounts, staff assignments, location tracking, and manager reports.",
    modules: [
      { title: "Managers & Assignments", href: "/dashboard/managers", description: "Create manager accounts, assign staff with assigned locations, and monitor current locations.", icon: UserRoundCog },
      { title: "Staff Location Map", href: "/dashboard/staff-map", description: "Live map of every staff member's assigned deployment location and the current location recorded by their manager.", icon: MapPinned },
      { title: "Manager Reports", href: "/dashboard/manager-reports", description: "Review and acknowledge reports submitted by field managers.", icon: ClipboardCheck },
    ],
  },
  {
    label: "People & HR",
    blurb: "The employee lifecycle from onboarding through exit.",
    modules: [
      { title: "Employees", href: "/dashboard/employees", description: "Employee records, job details, compensation, and employment status.", icon: UserCog },
      { title: "Onboarding", href: "/dashboard/onboarding", description: "Onboarding tasks and checklists for new team members.", icon: ClipboardList },
      { title: "Documents", href: "/dashboard/documents", description: "Employee documents, expiry tracking, and compliance records.", icon: FileStack },
      { title: "Attendance & Leave", href: "/dashboard/attendance", description: "Attendance records and leave requests awaiting a decision.", icon: Clock3 },
      { title: "Staff Clock Records", href: "/dashboard/staff-attendance", description: "Daily staff clock-in and clock-out times from the staff dashboard, with hours worked.", icon: Clock3 },
      { title: "Performance", href: "/dashboard/performance", description: "Performance reviews, goals, strengths, and improvement plans.", icon: Star },
      { title: "Training", href: "/dashboard/training", description: "Training records, providers, and certificates.", icon: GraduationCap },
      { title: "Exits & Clearance", href: "/dashboard/exits", description: "Exit records, clearance tasks, and offboarding status.", icon: DoorOpen },
    ],
  },
  {
    label: "Finance & legal",
    blurb: "Payroll, compensation, and employment contracts.",
    modules: [
      { title: "Payroll & Compensation", href: "/dashboard/payroll", description: "Payroll records, approvals, payslips, and compensation records.", icon: Wallet },
      { title: "Contracts", href: "/dashboard/contracts", description: "Employee contracts, start and end dates, and renewal tracking.", icon: BadgeCheck },
    ],
  },
  {
    label: "Communication",
    blurb: "Messages, enquiries, and correspondence with clients and candidates.",
    modules: [
      { title: "Contact Enquiries", href: "/dashboard/contact-enquiries", description: "Messages from the public Contact page. Review, respond, and record follow-up notes.", icon: Inbox },
      { title: "Communications", href: "/dashboard/communications", description: "Log calls, emails, and messages linked to clients, candidates, and employees.", icon: MessageSquare },
      { title: "Notifications", href: "/dashboard/notifications", description: "System alerts for new registrations, applications, enquiries, and HR actions.", icon: Bell },
      { title: "Tasks & Activities", href: "/dashboard/tasks", description: "Assign, prioritise, and complete team tasks and follow-ups.", icon: CheckSquare },
    ],
  },
  {
    label: "Insights & governance",
    blurb: "Reporting, data exports, audit history, and system configuration.",
    modules: [
      { title: "Reports & Analytics", href: "/dashboard/reports", description: "Live module counts and CSV exports for applicants, clients, registrations, employees, payroll, and more.", icon: BarChart3 },
      { title: "Audit Logs", href: "/dashboard/audit-logs", description: "A chronological record of activity and changes across the platform.", icon: ScrollText },
      { title: "User Management", href: "/dashboard/users", description: "Team accounts and role assignments for administrators and staff.", icon: Shield },
      { title: "Settings", href: "/dashboard/settings", description: "Organisation profile, branding, notifications, and system settings.", icon: Settings },
    ],
  },
];

const publicLinks: ModuleItem[] = [
  { title: "Dashboard overview", href: "/dashboard", description: "Open the live operational dashboard.", icon: LayoutDashboard },
  { title: "Client registration form", href: "/clients/register", description: "Public SOP-first Client Registration Form flow.", icon: FileSignature },
  { title: "Staff registration form", href: "/staff/register", description: "Public Staff Registration Form flow.", icon: UserPlus },
  { title: "Public website", href: "/", description: "View the Beryl Technology Ltd. public website.", icon: Globe },
];

function Kpi({
  label,
  value,
  hint,
  href,
  tone = "default",
}: {
  label: string;
  value: number | string;
  hint?: string;
  href: string;
  tone?: "default" | "attention" | "good";
}) {
  const toneClass =
    tone === "attention"
      ? "border-[#ecd9bd] bg-[#fdf8f0]"
      : tone === "good"
        ? "border-[#cfe3d8] bg-[#f3f9f5]"
        : "border-[#e6e0d8] bg-white";
  return (
    <Link
      href={href}
      className={`group rounded-2xl border p-4 transition-shadow hover:shadow-sm ${toneClass}`}
    >
      <p className="text-xs font-medium uppercase tracking-[0.08em] text-[#7a8683]">{label}</p>
      <div className="mt-1 flex items-end justify-between gap-3">
        <p className="font-display text-3xl leading-none text-[#223332]">{value}</p>
        <ArrowRight className="h-4 w-4 text-[#9aa5a2] transition-transform group-hover:translate-x-0.5 group-hover:text-[#2f5d57]" />
      </div>
      {hint ? <p className="mt-2 text-xs text-[#7f8b88]">{hint}</p> : null}
    </Link>
  );
}

function recentName(row: Record<string, unknown>) {
  return (
    [String(row.title || ""), String(row.full_name || row.fullName || "")].filter(Boolean).join(" ") ||
    String(row.email || "—")
  );
}

export default async function AdminPage() {
  const configured = isSupabaseConfigured();
  const profile = configured ? await getSessionProfile() : null;

  if (configured) {
    if (!profile) redirect("/login?next=/admin");
    if (!isAdminRole(profile.roles)) {
      if (profile.roles.includes("manager")) redirect("/managers");
      if (profile.roles.includes("client")) redirect("/client-portal");
      if (profile.roles.includes("employee")) redirect("/employee-portal");
      redirect("/");
    }
  }

  let stats: Awaited<ReturnType<typeof getDashboardStats>> | null = null;
  try {
    stats = await getDashboardStats();
  } catch (error) {
    console.error("admin stats error", error);
  }
  const t = (stats?.totals ?? {}) as Record<string, number>;
  const recentClients = (stats?.recentClientRegistrations ?? []) as Record<string, unknown>[];
  const recentStaff = (stats?.recentStaffRegistrations ?? []) as Record<string, unknown>[];

  return (
    <DashboardShell
      title="Admin Console"
      description="Full management of the entire Beryl platform — registrations, recruitment, clients, people, payroll, communication, reporting, and system settings."
      user={
        profile
          ? { email: profile.email, fullName: profile.fullName, roles: profile.roles }
          : null
      }
    >
      <div className="space-y-7">
        {!configured ? (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm leading-7 text-amber-900">
            <strong className="font-semibold">Local demo mode.</strong> Supabase authentication is not
            configured, so the Admin Console and dashboard are open without sign-in and data is stored
            locally. Configure Supabase environment variables to enable secure administrator access and
            the live multi-tenant database.
          </div>
        ) : null}

        {/* Quick actions */}
        <section className="rounded-2xl border border-[#e6e0d8] bg-white p-5 sm:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8a6530]">
                Admin quick actions
              </p>
              <h2 className="mt-1 font-display text-2xl text-[#223332]">Run the whole system from one place.</h2>
              <p className="mt-1 max-w-2xl text-sm leading-6 text-[#6a7a77]">
                Every module in the Beryl platform is linked below. Jump straight to new registrations,
                enquiries, recruitment, HR records, or reports.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href="/dashboard/client-registrations"
                className="inline-flex items-center gap-2 rounded-full bg-[#2f5d57] px-4 py-2 text-sm font-medium text-white hover:bg-[#254b46]"
              >
                Client registrations <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/dashboard/staff-registrations"
                className="inline-flex items-center gap-2 rounded-full bg-[#2f5d57] px-4 py-2 text-sm font-medium text-white hover:bg-[#254b46]"
              >
                Staff registrations <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/dashboard/deployment-letters"
                className="inline-flex items-center gap-2 rounded-full bg-[#2f5d57] px-4 py-2 text-sm font-medium text-white hover:bg-[#254b46]"
              >
                Deployment letters <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/dashboard/contact-enquiries"
                className="inline-flex items-center gap-2 rounded-full border border-[#d6d0c8] bg-white px-4 py-2 text-sm font-medium text-[#3f5f59] hover:bg-[#f8f6f2]"
              >
                Contact enquiries
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-full border border-[#d6d0c8] bg-white px-4 py-2 text-sm font-medium text-[#3f5f59] hover:bg-[#f8f6f2]"
              >
                Dashboard overview
              </Link>
            </div>
          </div>
        </section>

        {/* KPIs */}
        <section>
          <div className="mb-3 flex items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl text-[#223332]">Live system snapshot</h2>
              <p className="mt-1 text-sm text-[#6a7a77]">
                {stats
                  ? "Counts pulled live from the platform data store."
                  : "Live counts are temporarily unavailable. The module links below still work."}
              </p>
            </div>
            <Link href="/dashboard/reports" className="text-sm font-medium text-[#2f5d57] hover:underline">
              Open reports
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <Kpi label="New client registrations" value={stats ? (t.newClientRegistrations ?? 0) : "—"} hint={`${t.clientRegistrations ?? 0} total client registrations`} href="/dashboard/client-registrations" tone="attention" />
            <Kpi label="New staff registrations" value={stats ? (t.newStaffRegistrations ?? 0) : "—"} hint={`${t.staffRegistrations ?? 0} total staff registrations`} href="/dashboard/staff-registrations" tone="attention" />
            <Kpi label="New contact enquiries" value={stats ? (t.newEnquiries ?? 0) : "—"} hint={`${t.enquiries ?? 0} total enquiries`} href="/dashboard/contact-enquiries" tone="attention" />
            <Kpi label="Deployment letters sent" value={stats ? (t.deploymentLettersSent ?? 0) : "—"} hint={`${t.deploymentLetters ?? 0} total packs · ${t.deploymentLettersPending ?? 0} draft/ready`} href="/dashboard/deployment-letters" tone="good" />
            <Kpi label="Unread notifications" value={stats ? (t.notificationsUnread ?? 0) : "—"} hint="Across all activity types" href="/dashboard/notifications" tone="attention" />
            <Kpi label="New applications" value={stats ? (t.newApplications ?? 0) : "—"} hint={`${t.applications ?? 0} applications total`} href="/dashboard/recruitment" />
            <Kpi label="Candidates" value={stats ? (t.candidates ?? 0) : "—"} hint={`${t.shortlisted ?? 0} shortlisted applications`} href="/dashboard/candidates" />
            <Kpi label="Active staffing requests" value={stats ? (t.activeRequests ?? 0) : "—"} hint={`${t.pendingRequests ?? 0} pending review`} href="/dashboard/staffing-requests" />
            <Kpi label="Clients" value={stats ? (t.clients ?? 0) : "—"} hint="Households & organisations" href="/dashboard/clients" />
            <Kpi label="Active employees" value={stats ? (t.activeEmployees ?? 0) : "—"} hint={`${t.onLeave ?? 0} on leave`} href="/dashboard/employees" tone="good" />
            <Kpi label="Active deployments" value={stats ? (t.deployments ?? 0) : "—"} hint={`${t.interviewsScheduled ?? 0} interviews scheduled`} href="/dashboard/deployments" tone="good" />
            <Kpi label="Payroll awaiting approval" value={stats ? (t.payrollDraft ?? 0) : "—"} hint={`${t.payrollApproved ?? 0} approved, not paid`} href="/dashboard/payroll" />
            <Kpi label="Overdue tasks" value={stats ? (t.tasksOverdue ?? 0) : "—"} hint={`${t.leavePending ?? 0} leave requests pending`} href="/dashboard/tasks" tone="attention" />
          </div>
        </section>

        {/* Recent registrations */}
        <section className="grid gap-6 xl:grid-cols-2">
          <div className="rounded-2xl border border-[#e6e0d8] bg-white p-6">
            <div className="mb-4 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold text-[#243332]">Recent client registrations</h2>
                <p className="mt-1 text-sm text-[#6a7a77]">Latest Client Registration Form submissions.</p>
              </div>
              <Link href="/dashboard/client-registrations" className="text-sm font-medium text-[#2f5d57] hover:underline">
                Manage all
              </Link>
            </div>
            <div className="space-y-3">
              {recentClients.length === 0 ? (
                <p className="rounded-xl border border-dashed border-[#e6e0d8] px-4 py-6 text-sm text-[#7a8683]">
                  No client registrations yet. Submissions from{" "}
                  <Link href="/clients/register" className="font-medium text-[#2f5d57] underline underline-offset-4">
                    /clients/register
                  </Link>{" "}
                  will appear here.
                </p>
              ) : (
                recentClients.slice(0, 5).map((row) => (
                  <Link
                    key={String(row.id || row.reference)}
                    href="/dashboard/client-registrations"
                    className="flex items-center justify-between gap-4 rounded-xl border border-[#eee8e0] px-4 py-3 transition hover:border-[#cfdad6]"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-[#2f3a38]">{recentName(row)}</p>
                      <p className="truncate text-xs text-[#7a8683]">
                        {String(row.reference || "")} · {String(row.email || "")}
                      </p>
                    </div>
                    <StatusPill value={String(row.status || "submitted")} />
                  </Link>
                ))
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-[#e6e0d8] bg-white p-6">
            <div className="mb-4 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold text-[#243332]">Recent staff registrations</h2>
                <p className="mt-1 text-sm text-[#6a7a77]">Latest Staff Registration Form submissions.</p>
              </div>
              <Link href="/dashboard/staff-registrations" className="text-sm font-medium text-[#2f5d57] hover:underline">
                Manage all
              </Link>
            </div>
            <div className="space-y-3">
              {recentStaff.length === 0 ? (
                <p className="rounded-xl border border-dashed border-[#e6e0d8] px-4 py-6 text-sm text-[#7a8683]">
                  No staff registrations yet. Submissions from{" "}
                  <Link href="/staff/register" className="font-medium text-[#2f5d57] underline underline-offset-4">
                    /staff/register
                  </Link>{" "}
                  will appear here.
                </p>
              ) : (
                recentStaff.slice(0, 5).map((row) => {
                  const cats = Array.isArray(row.staff_categories)
                    ? row.staff_categories.map(String)
                    : Array.isArray(row.staffCategories)
                      ? row.staffCategories.map(String)
                      : [];
                  return (
                    <Link
                      key={String(row.id || row.reference)}
                      href="/dashboard/staff-registrations"
                      className="flex items-center justify-between gap-4 rounded-xl border border-[#eee8e0] px-4 py-3 transition hover:border-[#cfdad6]"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium text-[#2f3a38]">{recentName(row)}</p>
                        <p className="truncate text-xs text-[#7a8683]">
                          {String(row.reference || "")}
                          {cats.length ? ` · ${cats.join(", ")}` : ""}
                        </p>
                      </div>
                      <StatusPill value={String(row.status || "submitted")} />
                    </Link>
                  );
                })
              )}
            </div>
          </div>
        </section>

        {/* Module directory */}
        <section className="space-y-6">
          <div>
            <h2 className="font-display text-2xl text-[#223332]">All management modules</h2>
            <p className="mt-1 text-sm text-[#6a7a77]">
              Full management of the entire system, grouped by function. Every link opens the live
              dashboard module with search, filters, create, edit, and delete controls.
            </p>
          </div>

          {moduleGroups.map((group) => (
            <div key={group.label}>
              <div className="mb-3 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <h3 className="text-sm font-semibold uppercase tracking-[0.12em] text-[#2f5d57]">
                  {group.label}
                </h3>
                <p className="text-xs text-[#8a9693]">{group.blurb}</p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {group.modules.map((mod) => {
                  const Icon = mod.icon;
                  return (
                    <Link
                      key={mod.href}
                      href={mod.href}
                      className="group flex gap-4 rounded-2xl border border-[#e6e0d8] bg-white p-4 transition hover:border-[#b9cfc9] hover:shadow-sm"
                    >
                      <span className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-[#edf4f2] text-[#4f7470]">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="min-w-0">
                        <span className="flex items-center gap-2 font-semibold text-[#223332]">
                          {mod.title}
                          <ArrowRight className="h-3.5 w-3.5 text-[#a7b3b0] transition-transform group-hover:translate-x-0.5 group-hover:text-[#2f5d57]" />
                        </span>
                        <span className="mt-1 block text-sm leading-6 text-[#6a7a77]">
                          {mod.description}
                        </span>
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </section>

        {/* Public site & registration shortcuts */}
        <section>
          <div className="mb-3">
            <h3 className="text-sm font-semibold uppercase tracking-[0.12em] text-[#2f5d57]">
              Public pages &amp; registration forms
            </h3>
            <p className="mt-1 text-xs text-[#8a9693]">
              Open the public-facing pages that feed this system.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {publicLinks.map((mod) => {
              const Icon = mod.icon;
              return (
                <Link
                  key={mod.href}
                  href={mod.href}
                  className="group flex gap-3 rounded-2xl border border-[#e6e0d8] bg-white p-4 transition hover:border-[#b9cfc9] hover:shadow-sm"
                >
                  <span className="flex h-9 w-9 flex-none items-center justify-center rounded-xl bg-[#edf4f2] text-[#4f7470]">
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-medium text-[#223332]">{mod.title}</span>
                    <span className="mt-0.5 block text-xs leading-5 text-[#6a7a77]">{mod.description}</span>
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {!configured ? (
          <div className="flex items-start gap-3 rounded-2xl border border-[#e6e0d8] bg-[#fbf9f6] px-5 py-4 text-sm leading-7 text-[#5f6d6a]">
            <AlertCircle className="mt-1 h-4 w-4 flex-none text-[#8a6530]" />
            <p>
              Signed in staff can open this console at{" "}
              <code className="rounded bg-white px-1.5 py-0.5 text-xs text-[#223332]">/admin</code>.
              When Supabase is configured, unauthenticated visitors are sent to{" "}
              <Link href="/login?next=/admin" className="font-medium text-[#2f5d57] underline underline-offset-4">
                sign in
              </Link>{" "}
              and only administrator or recruitment/HR roles can enter the console and dashboard.
            </p>
          </div>
        ) : null}
      </div>
    </DashboardShell>
  );
}
