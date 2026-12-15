import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { convertStaffRegistrationToCandidate } from "@/lib/services/store";
import { requireAdminApi } from "@/lib/auth/guards";
import { logAudit } from "@/lib/services/audit";

export const dynamic = "force-dynamic";

const schema = z.object({ id: z.string().uuid() });

export async function POST(req: NextRequest) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;
  try {
    const parsed = schema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json(
        { error: "A valid staff registration id is required." },
        { status: 400 },
      );
    }
    const result = await convertStaffRegistrationToCandidate(parsed.data.id);
    if (!result) {
      return NextResponse.json({ error: "Staff registration not found." }, { status: 404 });
    }
    await logAudit({
      action: result.created ? "staff_registration.converted" : "staff_registration.linked",
      entityType: "staff_registrations",
      entityId: parsed.data.id,
      actorEmail: auth.profile?.email ?? null,
      actorId: auth.profile?.id ?? null,
      details: { candidateId: result.candidateId, created: result.created },
    });
    return NextResponse.json({ ok: true, ...result });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Could not add this registration to the candidate database.",
      },
      { status: 500 },
    );
  }
}
