import "server-only";

import { Resend } from "resend";
import type { Automation, InboxItem } from "@/lib/schemas";

export async function sendRunSummaryEmail({
  automation,
  inboxItem,
}: {
  automation: Automation;
  inboxItem: InboxItem;
}) {
  const apiKey = process.env.RESEND_API_KEY;
  const appUrl = process.env.APP_URL ?? "http://localhost:3000";
  const from = process.env.EMAIL_FROM ?? "Agent Reminders <onboarding@resend.dev>";
  const link = `${appUrl}/inbox/${inboxItem.id}`;

  const subject = `${automation.name} is done`;
  const text = `${inboxItem.summary}\n\nView full run: ${link}`;

  if (!apiKey) {
    console.info("Email skipped. Set RESEND_API_KEY to send:", {
      to: automation.email,
      subject,
      text,
    });
    return { skipped: true };
  }

  const resend = new Resend(apiKey);
  try {
    return await resend.emails.send({
      from,
      to: automation.email,
      subject,
      text,
    });
  } catch (error) {
    console.error("Email delivery failed; keeping run result in Inbox.", error);
    return { error };
  }
}
