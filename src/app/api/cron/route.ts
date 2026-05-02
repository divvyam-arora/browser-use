import { NextResponse } from "next/server";
import { runDueAutomations } from "@/lib/scheduler";

function isAuthorized(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return true;
  return request.headers.get("authorization") === `Bearer ${secret}`;
}

export async function GET(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const result = await runDueAutomations();
  return NextResponse.json(result);
}

export async function POST(request: Request) {
  return GET(request);
}
