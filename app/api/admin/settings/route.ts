import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/guards";
import { getSettings, saveSettings } from "@/lib/services/store";

export async function GET() {
  const auth = await requireAdminApi(["super_admin", "admin"]);
  if (!auth.ok) return auth.response;
  const settings = await getSettings();
  return NextResponse.json({ settings });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminApi(["super_admin", "admin"]);
  if (!auth.ok) return auth.response;

  const body = await req.json().catch(() => ({}));
  const settings = (body && typeof body === "object" && body.settings && typeof body.settings === "object")
    ? body.settings
    : (body && typeof body === "object" ? body : {});

  await saveSettings(settings as Record<string, string>);
  return NextResponse.json({ ok: true, settings });
}
