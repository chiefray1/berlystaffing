import { NextResponse } from "next/server";
import { z } from "zod";
import { createContactEnquiry } from "@/lib/services/store";

const schema = z.object({
  name: z.string().min(2).max(120),
  email: z.string().email().max(200),
  phone: z.string().max(40).optional().default(""),
  subject: z.string().max(200).optional().default(""),
  message: z.string().min(5).max(6000),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Please check your details and try again." }, { status: 400 });
    }
    const result = await createContactEnquiry(parsed.data);
    return NextResponse.json({ ok: true, reference: result.reference });
  } catch (e) {
    console.error("contact error", e);
    return NextResponse.json({ error: "Unable to send your message right now." }, { status: 500 });
  }
}
