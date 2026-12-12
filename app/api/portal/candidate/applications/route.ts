import { NextRequest, NextResponse } from "next/server";
import { listRecords } from "@/lib/services/store";
import { getSessionProfile } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/supabase/admin";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const emailParam = (searchParams.get("email") || "").trim().toLowerCase();

  if (isSupabaseConfigured()) {
    const profile = await getSessionProfile();
    if (!profile) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const email = (profile.email || "").toLowerCase();
    const items = (await listRecords("job_applications")).filter((r) => String(r.email || "").toLowerCase() === email);
    return NextResponse.json({ items });
  }

  const items = (await listRecords("job_applications")).filter((r) => !emailParam || String(r.email || "").toLowerCase() === emailParam);
  return NextResponse.json({ items, demo: true });
}
