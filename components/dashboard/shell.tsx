"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { siteConfig } from "@/lib/site";
import {
  LayoutDashboard, Briefcase, Users, UserCheck, CalendarClock, Building2, FileText,
  ClipboardList, UserCog, FileStack, Clock3, Star, MapPin, Wallet, BadgeCheck,
  MessageSquare, CheckSquare, BarChart3, Bell, Settings, Shield, ScrollText, Menu, X, LogOut, ChevronRight, UserCircle2, Target, GraduationCap, DoorOpen, FileSignature, UserPlus, Inbox, LayoutGrid, Send, FolderOpen, UserRoundCog, ClipboardCheck, MapPinned, Sparkles
} from "lucide-react";
import { useDashboardUser } from "./session-provider";

const navGroups = [
  {
    label: "Workspace",
    items: [
      { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
      { label: "Notifications", href: "/dashboard/notifications", icon: Bell },
      { label: "Tasks & Activities", href: "/dashboard/tasks", icon: CheckSquare },
    ],
  },
  {
    label: "Recruitment",
    items: [
      { label: "Recruitment (ATS)", href: "/dashboard/recruitment", icon: UserCheck },
      { label: "Job Management", href: "/dashboard/jobs", icon: Briefcase },
      { label: "Candidates", href: "/dashboard/candidates", icon: Users },
      { label: "Interviews", href: "/dashboard/interviews", icon: CalendarClock },
      { label: "Candidate Matching", href: "/dashboard/matching", icon: Target },
    ],
  },
  {
    label: "Clients & placements",
    items: [
      { label: "Clients", href: "/dashboard/clients", icon: Building2 },
      { label: "Client Allocations", href: "/dashboard/client-allocations", icon: Users },
      { label: "Client Registrations", href: "/dashboard/client-registrations", icon: FileSignature },
      { label: "Staff Registrations", href: "/dashboard/staff-registrations", icon: UserPlus },
      { label: "Staffing Requests", href: "/dashboard/staffing-requests", icon: FileText },
      { label: "Deployments", href: "/dashboard/deployments", icon: MapPin },
      { label: "Deployment Letters", href: "/dashboard/deployment-letters", icon: Send },
      { label: "Document Library", href: "/dashboard/document-library", icon: FolderOpen },
    ],
  },
  {
    label: "People & HR",
    items: [
      { label: "Employees", href: "/dashboard/employees", icon: UserCog },
      { label: "Onboarding", href: "/dashboard/onboarding", icon: ClipboardList },
      { label: "Documents", href: "/dashboard/documents", icon: FileStack },
      { label: "Attendance & Leave", href: "/dashboard/attendance", icon: Clock3 },
      { label: "Staff Clock Records", href: "/dashboard/staff-attendance", icon: CalendarClock },
      { label: "Performance", href: "/dashboard/performance", icon: Star },
      { label: "Training", href: "/dashboard/training", icon: GraduationCap },
      { label: "Exits & Clearance", href: "/dashboard/exits", icon: DoorOpen },
    ],
  },
  {
    label: "Finance & legal",
    items: [
      { label: "Payroll & Compensation", href: "/dashboard/payroll", icon: Wallet },
      { label: "Contracts", href: "/dashboard/contracts", icon: BadgeCheck },
    ],
  },
  {
    label: "Communication",
    items: [
      { label: "Communications", href: "/dashboard/communications", icon: MessageSquare },
      { label: "Client Feedback", href: "/dashboard/client-feedback", icon: MessageSquare },
      { label: "Contact Enquiries", href: "/dashboard/contact-enquiries", icon: Inbox },
      { label: "Cleaning Bookings", href: "/dashboard/cleaning-bookings", icon: Sparkles },
    ],
  },
  {
    label: "Insights",
    items: [
      { label: "Reports & Analytics", href: "/dashboard/reports", icon: BarChart3 },
      { label: "Audit Logs", href: "/dashboard/audit-logs", icon: ScrollText },
    ],
  },
  {
    label: "Administration",
    items: [
      { label: "Admin Console", href: "/admin", icon: LayoutGrid },
      { label: "Managers", href: "/dashboard/managers", icon: UserRoundCog },
      { label: "Staff Map", href: "/dashboard/staff-map", icon: MapPinned },
      { label: "Manager Reports", href: "/dashboard/manager-reports", icon: ClipboardCheck },
      { label: "User Management", href: "/dashboard/users", icon: Shield },
      { label: "Settings", href: "/dashboard/settings", icon: Settings },
    ],
  },
];

export function DashboardShell({ children, title, description, actions, user }: { children: React.ReactNode; title: string; description?: string; actions?: React.ReactNode; user?: { email?: string | null; fullName?: string | null; roles?: string[] } | null; }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const ctxUser = useDashboardUser();
  const u = user ?? ctxUser;

  return (
    <div className="min-h-screen bg-[#f5f2ed] text-[#1f2a2a]">
      <div className="flex min-h-screen">
        {/* Sidebar */}
        <aside className={cn("fixed inset-y-0 left-0 z-40 w-[280px] border-r border-[#e3ddd5] bg-[#fbf9f6] transition-transform lg:translate-x-0", open ? "translate-x-0" : "-translate-x-full")}>
          <div className="flex h-full flex-col">
            <div className="flex h-[76px] items-center gap-3 border-b border-[#e8e2da] px-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#dfeae7] text-[13px] font-bold text-[#2f5d57]">BTL</div>
              <div className="min-w-0">
                <div className="truncate font-display text-[1.35rem] leading-none text-[#243332]">{siteConfig.name}</div>
                <div className="mt-1 text-[10px] font-semibold tracking-[0.16em] text-[#6d7b78] uppercase">Admin Console</div>
              </div>
              <button className="ml-auto rounded-lg p-2 text-[#6a7a77] lg:hidden" onClick={() => setOpen(false)} aria-label="Close menu"><X className="h-5 w-5" /></button>
            </div>
            <nav className="flex-1 overflow-y-auto px-3 py-4">
              {navGroups.map((group) => (
                <div key={group.label} className="mb-4 last:mb-0">
                  <p className="px-3 pb-1.5 pt-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#9aa5a2]">{group.label}</p>
                  <ul className="space-y-0.5">
                    {group.items.map((item) => {
                      const active = item.href === "/dashboard" ? pathname === "/dashboard" : pathname.startsWith(item.href);
                      const Icon = item.icon;
                      return (
                        <li key={item.href}>
                          <Link href={item.href} onClick={() => setOpen(false)} className={cn("flex items-center gap-3 rounded-xl px-3 py-2.5 text-[14px] transition-colors", active ? "bg-[#e7efed] text-[#23413d] font-medium" : "text-[#5b6967] hover:bg-[#f1eeea] hover:text-[#243332]")}>
                            <Icon className="h-4 w-4 flex-none" />
                            <span className="truncate">{item.label}</span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </nav>
            <div className="border-t border-[#e8e2da] p-4 space-y-2">
              {u ? (
                <div className="rounded-xl bg-[#f3f1ed] px-3 py-3">
                  <div className="flex items-center gap-2 text-sm font-medium text-[#31403e]"><UserCircle2 className="h-4 w-4" /> <span className="truncate">{u.fullName || u.email || "Signed in"}</span></div>
                  {u.roles?.length ? <p className="mt-1 text-[11px] text-[#6f7b78] truncate">{u.roles.join(", ")}</p> : null}
                  <form action="/api/auth/signout" method="post" className="mt-3">
                    <button className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-sm text-[#5b6967] hover:bg-[#ebe7e1]"><LogOut className="h-4 w-4" /> Sign out</button>
                  </form>
                </div>
              ) : (
                <Link href="/login" className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm text-[#5b6967] hover:bg-[#f1eeea]">
                  <UserCircle2 className="h-4 w-4" /> Sign in
                </Link>
              )}
              <Link href="/" className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm text-[#5b6967] hover:bg-[#f1eeea]">
                <LogOut className="h-4 w-4" /> Back to website
              </Link>
            </div>
          </div>
        </aside>

        {open && <button className="fixed inset-0 z-30 bg-black/20 lg:hidden" onClick={() => setOpen(false)} aria-label="Close menu overlay" />}

        {/* Main */}
        <div className="flex min-w-0 flex-1 flex-col lg:pl-[280px]">
          <header className="sticky top-0 z-20 flex h-[76px] items-center gap-4 border-b border-[#e3ddd5] bg-[#f5f2ed]/92 px-4 backdrop-blur md:px-8">
            <button className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#ddd6cd] bg-white text-[#2f3a38] lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu">
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 text-xs text-[#7a8683]">
                <span>Dashboard</span>
                {pathname !== "/dashboard" && <><ChevronRight className="h-3.5 w-3.5" /><span className="truncate text-[#556564]">{title}</span></>}
              </div>
              <h1 className="truncate font-display text-[1.7rem] leading-tight text-[#223332]">{title}</h1>
            </div>
            <div className="flex items-center gap-3">{actions}</div>
          </header>
          <main className="flex-1 px-4 py-6 md:px-8 md:py-8">
            {description && <p className="mb-6 max-w-3xl text-[15px] leading-7 text-[#667472]">{description}</p>}
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
