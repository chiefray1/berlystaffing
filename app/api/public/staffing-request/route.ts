import { NextResponse } from "next/server";
import { z } from "zod";
import { createStaffingRequest } from "@/lib/services/store";

const schema = z.object({
  fullName: z.string().min(2).max(120),
  companyName: z.string().max(160).optional().default(""),
  email: z.string().email().max(200),
  phone: z.string().min(7).max(40),
  location: z.string().min(2).max(200),
  staffingArea: z.string().min(2).max(120),
  position: z.string().min(2).max(120),
  timeframe: z.string().min(2).max(120),
  quantity: z.coerce.number().int().min(1).max(500).optional().default(1),
  startDate: z.string().max(40).optional().default(""),
  budgetRange: z.string().max(120).optional().default(""),
  responsibilities: z.string().max(4000).optional().default(""),
  specialRequirements: z.string().max(2000).optional().default(""),
  details: z.string().max(4000).optional().default(""),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Please check your details and try again." }, { status: 400 });
    }
    const result = await createStaffingRequest(parsed.data);
    return NextResponse.json({ ok: true, reference: result.reference });
  } catch (e) {
    console.error("staffing-request error", e);
    return NextResponse.json({ error: "Unable to submit your request right now." }, { status: 500 });
  }
}
