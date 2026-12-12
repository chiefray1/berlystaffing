import { DashboardShell } from "@/components/dashboard/shell";
import { listAuditLogs } from "@/lib/services/audit";
import { listRecords } from "@/lib/services/store";

export const dynamic = "force-dynamic";

type AuditItem = { action: string; entity: string; detail?: string; ref?: string; at?: string; actor?: string };

function asString(v: unknown) { return typeof v === "string" ? v : v == null ? "" : String(v); }

export default async function Page() {
  let items: AuditItem[] = [];
  try {
    const logs = await listAuditLogs();
    items = logs.map((l) => {
      const r = l as Record<string, unknown>;
      const details = (r.details || {}) as Record<string, unknown>;
      return {
        action: asString(r.action),
        entity: asString(r.entityType || r.entity_type),
        detail: asString(details.collection || details.patchKeys || details.summary || ""),
        ref: asString(r.entityId || r.entity_id),
        at: asString(r.createdAt || r.created_at),
        actor: asString(r.actorEmail || r.actor_email),
      };
    });
  } catch {
    // fallback below
  }

  if (items.length === 0) {
    const [enquiries, apps, reqs] = await Promise.all([
      listRecords("contact_enquiries"),
      listRecords("job_applications"),
      listRecords("staffing_requests"),
    ]);
    items = [
      ...enquiries.map((i) => ({ action: "Contact enquiry received", entity: "contact_enquiries", detail: asString(i.subject || i.name), ref: asString(i.reference), at: asString(i.createdAt || i.created_at) })),
      ...apps.map((i) => ({ action: "Job application received/updated", entity: "job_applications", detail: `${asString(i.full_name || i.fullName)} - ${asString(i.position)}`, ref: asString(i.reference), at: asString(i.updatedAt || i.createdAt || i.created_at) })),
      ...reqs.map((i) => ({ action: "Staffing request received/updated", entity: "staffing_requests", detail: `${asString(i.full_name || i.fullName)} - ${asString(i.position_needed || i.position)}`, ref: asString(i.reference), at: asString(i.updatedAt || i.createdAt || i.created_at) })),
    ].sort((a, b) => asString(b.at).localeCompare(asString(a.at))).slice(0, 100);
  }

  return (
    <DashboardShell title="Audit Logs" description="A trace of key business events and record activity. Uses Supabase audit_logs when configured; falls back to local activity records in demo mode.">
      <div className="overflow-hidden rounded-2xl border border-[#e6e0d8] bg-white">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-[#f8f6f2] text-[#5f6d6a]">
              <tr>
                <th className="px-4 py-3 font-semibold">Time</th>
                <th className="px-4 py-3 font-semibold">Action</th>
                <th className="px-4 py-3 font-semibold">Entity</th>
                <th className="px-4 py-3 font-semibold">Detail</th>
                <th className="px-4 py-3 font-semibold">Actor / Ref</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eee8e0]">
              {items.length === 0 ? (
                <tr><td colSpan={5} className="px-4 py-10 text-center text-[#7a8683]">No activity recorded yet. Actions like form submissions and record updates will appear here.</td></tr>
              ) : items.map((it, idx) => (
                <tr key={idx} className="hover:bg-[#fcfaf7]">
                  <td className="px-4 py-3 text-[#667472] whitespace-nowrap">{it.at ? new Date(it.at).toLocaleString() : "—"}</td>
                  <td className="px-4 py-3 text-[#2f3a38] font-medium">{it.action || "—"}</td>
                  <td className="px-4 py-3 text-[#667472]">{it.entity || "—"}</td>
                  <td className="px-4 py-3 text-[#667472]">{it.detail || "—"}</td>
                  <td className="px-4 py-3 text-[#667472] text-xs">
                    <div>{it.actor || "—"}</div>
                    <div className="font-mono text-[11px] text-[#7e8a87]">{it.ref || ""}</div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardShell>
  );
}
