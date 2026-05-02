import "server-only";

import { getBrowserUseClient, hasBrowserUseKey } from "@/lib/browser-use";
import {
  completeRun,
  createInboxItem,
  createRun,
  getAutomation,
  updateAutomationRunState,
} from "@/lib/db";
import { sendRunSummaryEmail } from "@/lib/email";
import { nextRunForSchedule } from "@/lib/schedule";
import type { Automation } from "@/lib/schemas";

function buildBrowserTask(automation: Automation) {
  const urlContext = automation.urls.length
    ? `\n\nTarget URLs:\n${automation.urls.map((url) => `- ${url}`).join("\n")}`
    : "";

  return `${automation.prompt}${urlContext}\n\nReturn a concise summary of the important findings for the user.`;
}

function summarizeOutput(output: unknown, fallback: string) {
  if (typeof output === "string" && output.trim()) {
    return output.trim();
  }

  if (output) {
    return JSON.stringify(output);
  }

  return fallback;
}

export async function runAutomation(automationId: string) {
  const automation = getAutomation(automationId);
  if (!automation) throw new Error("Automation not found.");

  const run = createRun(automation.id);

  try {
    let output: string;
    let summary: string;
    let liveUrl: string | null = null;
    let browserUseSessionId: string | null = null;

    if (hasBrowserUseKey()) {
      const client = getBrowserUseClient();
      const result = await client.run(buildBrowserTask(automation));
      output =
        typeof result.output === "string" ? result.output : JSON.stringify(result.output);
      summary = summarizeOutput(result.output, "Automation completed.");
      liveUrl = result.liveUrl ?? null;
      browserUseSessionId = result.id ?? null;
    } else {
      summary =
        "Demo run complete. Add BROWSER_USE_API_KEY to execute this automation with Browser Use.";
      output = [
        `Automation: ${automation.name}`,
        `Task: ${automation.prompt}`,
        automation.urls.length ? `Targets: ${automation.urls.join(", ")}` : "Targets: inferred",
        summary,
      ].join("\n");
    }

    const completed = completeRun(run.id, {
      status: "completed",
      output,
      summary,
      error: null,
      liveUrl,
      browserUseSessionId,
    });

    const completedAt = completed?.completedAt ?? new Date().toISOString();
    updateAutomationRunState(
      automation.id,
      completedAt,
      nextRunForSchedule(automation.schedule, new Date(completedAt), automation.scheduleTime),
    );

    const inboxItem = createInboxItem({
      runId: run.id,
      automationId: automation.id,
      title: automation.name,
      summary,
      status: "completed",
    });

    await sendRunSummaryEmail({ automation, inboxItem });
    return { run: completed, inboxItem };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    const completed = completeRun(run.id, {
      status: "failed",
      output: null,
      summary: `Automation failed: ${message}`,
      error: message,
      liveUrl: null,
      browserUseSessionId: null,
    });
    const completedAt = completed?.completedAt ?? new Date().toISOString();
    updateAutomationRunState(
      automation.id,
      completedAt,
      nextRunForSchedule(automation.schedule, new Date(completedAt), automation.scheduleTime),
    );

    const inboxItem = createInboxItem({
      runId: run.id,
      automationId: automation.id,
      title: automation.name,
      summary: `Automation failed: ${message}`,
      status: "failed",
    });

    await sendRunSummaryEmail({ automation, inboxItem });
    return { run: completed, inboxItem };
  }
}
