import { NextResponse } from "next/server";
import { z } from "zod";
import { createJobApplication } from "@/lib/services/store";

const optionalText = (max: number) => z.string().max(max).optional().default("");

const schema = z.object({
  fullName: z.string().min(2).max(120),
  email: z.string().email().max(200),
  phone: z.string().min(7).max(40),
  position: z.string().min(2).max(120),
  experience: optionalText(6000),
  skills: optionalText(1000),
  qualifications: optionalText(1000),
  expectedSalary: optionalText(60),
  availability: optionalText(120),
  address: optionalText(300),
  city: optionalText(120),
  state: optionalText(120),
  cvUrl: z.string().max(1200).optional().default(""),
  jobPositionId: z.union([z.string().uuid(), z.literal("")]).optional(),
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
