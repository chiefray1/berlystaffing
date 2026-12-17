import { listRecords } from "./store";

export type AnyRecord = Record<string, unknown>;

export async function getDashboardStats() {
  const [apps, candidates, requests, employees, clients, interviews, tasks, enquiries, placements, documents, payroll, leave, contracts, notifications, clientRegistrations, staffRegistrations, dispatches] = await Promise.all([
    listRecords("job_applications"),
    listRecords("candidates"),
    listRecords("staffing_requests"),
    listRecords("employees"),
    listRecords("clients"),
    listRecords("interviews"),
    listRecords("tasks"),
    listRecords("contact_enquiries"),
    listRecords("placements"),
    listRecords("employee_documents"),
    listRecords("payroll_records"),
    listRecords("leave_requests"),
    listRecords("employee_contracts"),
    listRecords("notifications"),
    listRecords("client_registrations"),
    listRecords("staff_registrations"),
    listRecords("document_dispatches"),
  ]);

  const byStatus = (items: AnyRecord[], status: string) => items.filter((i) => String(i.status || "") === status).length;
  const activeEmployees = employees.filter((e) => ["active", "confirmed", "probation", "onboarding"].includes(String(e.status || "")));
  const now = new Date();
  const in30Days = new Date(now.getTime() + 30 * 86_400_000);

  const expiring = (items: AnyRecord[], key: string) => {
    let soon = 0, expired = 0;
    for (const item of items) {
      const raw = item[key] ?? item.expires_at;
      if (!raw) continue;
      const date = new Date(String(raw));
      if (Number.isNaN(date.getTime())) continue;
      if (date < now) expired += 1;
      else if (date <= in30Days) soon += 1;
    }
    return { soon, expired };
  };

  const docs = expiring(documents, "expiresAt");
  const contractDates = expiring(contracts, "endDate");

  return {
    totals: {
      candidates: candidates.length,
      applications: apps.length,
      newApplications: byStatus(apps, "new_application") + byStatus(apps, "new"),
      underReview: byStatus(apps, "under_review") + byStatus(apps, "initial_screening"),
      shortlisted: byStatus(apps, "shortlisted"),
      interviewsScheduled: interviews.filter((i) => String(i.status || "") === "scheduled").length,
      successful: byStatus(apps, "hired") + byStatus(apps, "selected") + byStatus(apps, "offer_accepted"),
      activeEmployees: activeEmployees.length,
      onLeave: employees.filter((e) => String(e.status || "") === "on_leave").length,
      clients: clients.length,
      activeRequests: requests.filter((r) => !["placement_completed", "cancelled"].includes(String(r.status || ""))).length,
      pendingRequests: requests.filter((r) => ["request_received", "new", "requirements_review"].includes(String(r.status || ""))).length,
      deployments: listCount(placements, (p: AnyRecord) => ["active_placement", "deployment"].includes(String(p.status || ""))),
      enquiries: enquiries.length,
      tasksOverdue: tasks.filter((t) => String(t.status || "") !== "completed" && t.dueDate && new Date(String(t.dueDate)) < now).length,
      documents: documents.length,
      documentsExpiring: docs.soon,
      documentsExpired: docs.expired,
      contractsExpiring: contractDates.soon,
      payrollDraft: byStatus(payroll, "draft"),
      payrollApproved: byStatus(payroll, "approved"),
      leavePending: byStatus(leave, "pending"),
      notificationsUnread: notifications.filter((n) => String(n.status || "") !== "read").length,
      clientRegistrations: clientRegistrations.length,
      newClientRegistrations: byStatus(clientRegistrations, "submitted"),
      staffRegistrations: staffRegistrations.length,
      newStaffRegistrations: byStatus(staffRegistrations, "submitted"),
      newEnquiries: byStatus(enquiries, "new"),
      deploymentLetters: dispatches.length,
      deploymentLettersSent: dispatches.filter((d) => ["sent", "partial"].includes(String(d.status || ""))).length,
      deploymentLettersPending: dispatches.filter((d) => ["draft", "ready"].includes(String(d.status || ""))).length,
    },
    recentApplications: apps.slice(-8).reverse(),
    recentRequests: requests.slice(-6).reverse(),
    recentEnquiries: enquiries.slice(-6).reverse(),
    recentClientRegistrations: latest(clientRegistrations, 6),
    recentStaffRegistrations: latest(staffRegistrations, 6),
    recentDispatches: latest(dispatches, 6),
    recentNotifications: notifications.slice(-6).reverse(),
    upcomingInterviews: interviews.filter((i) => String(i.status || "") === "scheduled").slice(0, 6),
    recentTasks: tasks.slice(-6).reverse(),
    appsByMonth: last6Months(apps),
    requestsByMonth: last6Months(requests),
    employeesByCategory: groupCount(employees, "employmentCategory", "Unspecified"),
    appsByStatus: groupCount(apps, "status", "new"),
  };
}

function listCount(items: AnyRecord[], pred: (i: AnyRecord) => boolean) { return items.filter(pred).length; }

function latest(items: AnyRecord[], limit: number) {
  return [...items]
    .sort((a, b) => {
      const aDate = String(a.createdAt || a.created_at || "");
      const bDate = String(b.createdAt || b.created_at || "");
      return bDate.localeCompare(aDate);
    })
    .slice(0, limit);
}

function groupCount(items: AnyRecord[], key: string, fallback: string) {
  const map = new Map<string, number>();
  for (const it of items) {
    const k = String(it[key] || fallback);
    map.set(k, (map.get(k) || 0) + 1);
  }
  return Array.from(map.entries()).map(([name, value]) => ({ name, value }));
}

function last6Months(items: AnyRecord[]) {
  const out: { name: string; value: number }[] = [];
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const name = d.toLocaleString("en-US", { month: "short" });
    const value = items.filter((it) => {
      const raw = it.createdAt || it.created_at;
      if (!raw) return false;
      const dt = new Date(String(raw));
      if (Number.isNaN(dt.getTime())) return false;
      return dt.getMonth() === d.getMonth() && dt.getFullYear() === d.getFullYear();
    }).length;
    out.push({ name, value });
  }
  return out;
}
