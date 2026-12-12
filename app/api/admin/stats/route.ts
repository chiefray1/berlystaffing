import { NextResponse } from "next/server";
import { getDashboardStats } from "@/lib/services/dashboard-data";
import { requireAdminApi } from "@/lib/auth/guards";

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;
  try {
    const stats = await getDashboardStats();
    return NextResponse.json(stats);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed to load stats" }, { status: 500 });
  }
}
