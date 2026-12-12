import { NextResponse } from "next/server";
import { z } from "zod";
import { createJobApplication } from "@/lib/services/store";

const schema = z.object({
  fullName: z.string().min(2).max(120),
  email: z.string().email().max(200),
  phone: z.string().min(7).max(40),
  position: z.string().min(2).max(120),
  experience: z.string().max(6000).optional().default(""),
  jobPositionId: z.string().uuid().optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Please check your details and try again." }, { status: 400 });
    }
    const result = await createJobApplication(parsed.data);
    return NextResponse.json({ ok: true, reference: result.reference });
  } catch (e) {
    console.error("job-application error", e);
    return NextResponse.json({ error: "Unable to submit your application right now." }, { status: 500 });
  }
}
