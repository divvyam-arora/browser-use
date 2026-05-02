import { NextResponse } from "next/server";
import { z } from "zod";
import { runAutomation } from "@/lib/runner";

const runNowSchema = z.object({
  automationId: z.string().min(1),
});

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = runNowSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const result = await runAutomation(parsed.data.automationId);
  return NextResponse.json(result);
}
