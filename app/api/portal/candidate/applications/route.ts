import { NextRequest, NextResponse } from "next/server";
import { listRecords } from "@/lib/services/store";
import { getSessionProfile } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/supabase/admin";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const emailParam = (searchParams.get("email") || "").trim().toLowerCase();

  let emailFilter = emailParam;
  if (isSupabaseConfigured()) {
    const profile = await getSessionProfile();
    if (!profile) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    emailFilter = (profile.email || "").toLowerCase();
  }

  const matches = (record: Record<string, unknown>) =>
    !emailFilter || String(record.email || "").toLowerCase() === emailFilter;

  const applications = (await listRecords("job_applications")).filter(matches);
  const registrations = (await listRecords("staff_registrations"))
    .filter(matches)
    .map((record) => ({ ...record, recordType: "staff_registration" }));

  return NextResponse.json({
    items: [...registrations, ...applications],
    ...(isSupabaseConfigured() ? {} : { demo: true }),
  });
}
