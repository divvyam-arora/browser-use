import { NextResponse } from "next/server";
import { z } from "zod";
import { handleAssistantMessage } from "@/lib/assistant";

const assistantMessageSchema = z.object({
  message: z.string().min(1),
});

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = assistantMessageSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const result = await handleAssistantMessage(parsed.data.message);
  return NextResponse.json(result);
}
