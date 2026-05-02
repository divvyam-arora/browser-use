import { NextResponse } from "next/server";
import { automationInputSchema } from "@/lib/schemas";
import { createAutomation, listAutomations } from "@/lib/db";

export async function GET() {
  return NextResponse.json({ automations: listAutomations() });
}

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = automationInputSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const automation = createAutomation(parsed.data);
  return NextResponse.json({ automation }, { status: 201 });
}
