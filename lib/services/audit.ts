import { appendRecord, readCollection } from "./local-store";
import { isSupabaseAdminConfigured } from "@/lib/supabase/admin";

type AuditInput = {
  action: string;
  entityType: string;
  entityId?: string;
  actorId?: string | null;
  actorEmail?: string | null;
  details?: Record<string, unknown>;
};

export async function logAudit(input: AuditInput) {
  const record = {
    id: crypto.randomUUID(),
    action: input.action,
    entityType: input.entityType,
    entityId: input.entityId || null,
    actorId: input.actorId || null,
    actorEmail: input.actorEmail || null,
    details: input.details || {},
    createdAt: new Date().toISOString(),
  };

  if (isSupabaseAdminConfigured()) {
    try {
      const { createAdminClient } = await import("@/lib/supabase/admin");
      const admin = createAdminClient();
      await admin.from("audit_logs").insert({
        action: record.action,
        entity_type: record.entityType,
        entity_id: record.entityId,
        actor_id: record.actorId,
        actor_email: record.actorEmail,
        details: record.details,
      });
      return;
    } catch {
      // fall back to local log
    }
  }
  await appendRecord("audit_logs", record);
}

export async function listAuditLogs() {
  if (isSupabaseAdminConfigured()) {
    try {
      const { createAdminClient } = await import("@/lib/supabase/admin");
      const admin = createAdminClient();
      const { data } = await admin.from("audit_logs").select("*").order("created_at", { ascending: false }).limit(200);
      if (data) return data as Record<string, unknown>[];
    } catch {
      // fallback
    }
  }
  const items = await readCollection("audit_logs");
  return items.sort((a, b) => String(b.createdAt || b.created_at || "").localeCompare(String(a.createdAt || a.created_at || ""))).slice(0, 200);
}
