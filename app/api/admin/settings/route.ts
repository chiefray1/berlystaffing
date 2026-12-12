import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { requireAdminApi } from "@/lib/auth/guards";

const DATA_DIR = path.join(process.cwd(), ".data");
const FILE = path.join(DATA_DIR, "settings.json");

async function readSettings() {
  try {
    const raw = await fs.readFile(FILE, "utf8");
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export async function GET() {
  const auth = await requireAdminApi(["super_admin","admin"]);
  if (!auth.ok) return auth.response;
  const settings = await readSettings();
  return NextResponse.json({ settings });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminApi(["super_admin","admin"]);
  if (!auth.ok) return auth.response;
  const body = await req.json().catch(() => ({}));
  const settings = (body && typeof body === "object" && body.settings && typeof body.settings === "object")
    ? body.settings
    : (body && typeof body === "object" ? body : {});
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(settings, null, 2), "utf8");
  return NextResponse.json({ ok: true, settings });
}
