import "server-only";

import { z } from "zod";
import { automationInputSchema } from "@/lib/schemas";
import { parseAutomationRequest } from "@/lib/parser";
import { readEnvFromProject, getNotificationEmailFromEnv } from "@/lib/env-helpers";
import { listAutomations, updateAutomation, createAutomation } from "@/lib/db";
import { runAutomation } from "@/lib/runner";

const uuidRe =
  /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;

const partialAutomationSchema = automationInputSchema.partial().extend({
  enabled: z.boolean().optional(),
});

const assistantActionSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("list") }),
  z.object({ type: z.literal("answer"), message: z.string() }),
  z.object({ type: z.literal("run"), id: z.string().uuid() }),
  z.object({ type: z.literal("create"), automation: automationInputSchema }),
  z.object({
    type: z.literal("update"),
    id: z.string().uuid(),
    changes: partialAutomationSchema,
  }),
]);

type AssistantAction = z.infer<typeof assistantActionSchema>;

function openAiKey() {
  const fromProcess = process.env.OPENAI_API_KEY?.trim();
  if (fromProcess) return fromProcess;
  return readEnvFromProject("OPENAI_API_KEY")?.trim() || undefined;
}

function offlineGuidanceReply(): AssistantAction {
  const hasKey = Boolean(openAiKey());
  return {
    type: "answer",
    message: hasKey
      ? "Hi — I’m here. Try “list my automations”, “run [name]”, or describe a new scheduled task. If casual replies keep failing, check the terminal for OpenAI errors (billing / model)."
      : "Hi — add OPENAI_API_KEY to `.env` or `.env.local`, restart `npm run dev`, and I can chat more freely. You can still say “list my automations” or “run [name]” with the built-in commands.",
  };
}

function defaultNotificationEmail(): string {
  const fromEnv = getNotificationEmailFromEnv();
  if (fromEnv && z.string().email().safeParse(fromEnv).success) return fromEnv;
  const first = listAutomations()[0]?.email;
  if (first) return first;
  return "you@example.com";
}

function findAutomationByMessage(message: string) {
  const automations = listAutomations();
  const lower = message.toLowerCase();

  const uuidMatch = message.match(uuidRe);
  if (uuidMatch) {
    const byId = automations.find((a) => a.id === uuidMatch[0]);
    if (byId) return byId;
  }

  const sorted = [...automations].sort((a, b) => b.name.length - a.name.length);
  return sorted.find((a) => lower.includes(a.name.toLowerCase()));
}

function fallbackAction(message: string): AssistantAction {
  const lower = message.trim().toLowerCase();
  const email = defaultNotificationEmail();

  if (
    lower === "hi" ||
    lower === "hello" ||
    lower === "hey" ||
    lower.startsWith("hi ") ||
    lower.startsWith("hello ") ||
    lower.startsWith("hey ")
  ) {
    return offlineGuidanceReply();
  }

  if (
    lower.includes("list") ||
    lower.includes("show my") ||
    lower.includes("what automations") ||
    lower === "automations"
  ) {
    return { type: "list" };
  }

  const match = findAutomationByMessage(message);

  if (
    (lower.includes("run") ||
      lower.includes("execute") ||
      lower.includes("test now") ||
      lower.includes("run it")) &&
    match
  ) {
    return { type: "run", id: match.id };
  }

  if (
    (lower.includes("pause") ||
      lower.includes("disable") ||
      lower.includes("stop scheduling")) &&
    match
  ) {
    return { type: "update", id: match.id, changes: { enabled: false } };
  }

  if (
    (lower.includes("resume") || lower.includes("enable") || lower.includes("turn on")) &&
    match
  ) {
    return { type: "update", id: match.id, changes: { enabled: true } };
  }

  if (
    lower.includes("schedule") ||
    lower.includes("every ") ||
    lower.includes("remind me") ||
    lower.includes("create an automation") ||
    lower.includes("new automation") ||
    lower.includes("add automation")
  ) {
    return {
      type: "create",
      automation: parseAutomationRequest(message, email),
    };
  }

  return offlineGuidanceReply();
}

function unwrapLlmPayload(raw: unknown): unknown {
  if (!raw || typeof raw !== "object") return raw;
  const o = raw as Record<string, unknown>;
  if (typeof o.action === "object" && o.action) return o.action;
  if (typeof o.response === "object" && o.response) return o.response;
  if (typeof o.data === "object" && o.data) return o.data;
  if (typeof o.result === "object" && o.result) return o.result;
  return raw;
}

function parseModelJsonContent(content: string): unknown {
  let t = content.trim();
  const fence = /^```(?:json)?\s*\n?([\s\S]*?)\n?```$/i.exec(t);
  if (fence) t = fence[1].trim();
  return JSON.parse(t);
}

function coercedAnswer(raw: unknown): AssistantAction | null {
  if (!raw || typeof raw !== "object") return null;
  const o = raw as Record<string, unknown>;
  if (o.type === "answer" && typeof o.message === "string") {
    return { type: "answer", message: o.message };
  }
  return null;
}

async function llmAction(message: string): Promise<AssistantAction> {
  const key = openAiKey();
  if (!key) return fallbackAction(message);

  const automations = listAutomations().map((automation) => ({
    id: automation.id,
    name: automation.name,
    prompt: automation.prompt,
    schedule: automation.schedule,
    scheduleTime: automation.scheduleTime,
    email: automation.email,
    enabled: automation.enabled,
  }));

  let response: Response;
  try {
    response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4o-mini",
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content: `You are a control layer for a scheduled browser-agent app. Reply with a single JSON object only, no markdown.

Also handle casual greetings: use {"type":"answer","message":"..."} with a short friendly reply.

Shape (pick one):
{"type":"list"}
{"type":"answer","message":"..."}
{"type":"run","id":"<uuid>"}
{"type":"create","automation":{"name":"...","prompt":"...","urls":["https://..."],"schedule":"every_morning","scheduleTime":"09:00","email":"..."}}
{"type":"update","id":"<uuid>","changes":{"schedule":"weekly","scheduleTime":"14:30","prompt":"...","enabled":false}}

schedule must be one of: every_morning, weekdays_morning, monday_morning, weekly, daily.
scheduleTime is 24-hour HH:mm. Infer it from user wording; default to 09:00 when no time is given.
For create, urls may be []. Infer schedule from user wording.
When the user names an automation, pick the matching id from the automations list.`,
          },
          {
            role: "user",
            content: JSON.stringify({ message, automations }),
          },
        ],
      }),
    });
  } catch {
    return {
      type: "answer",
      message:
        "Could not reach OpenAI from this server (network error). Check your connection and try again.",
    };
  }

  if (!response.ok) {
    let detail = "";
    try {
      const errJson = (await response.json()) as { error?: { message?: string } };
      detail = errJson.error?.message ?? "";
    } catch {
      detail = await response.text();
    }
    return {
      type: "answer",
      message: `OpenAI returned ${response.status}${detail ? `: ${detail}` : ""}. Check OPENAI_API_KEY, billing, and model name (OPENAI_MODEL).`,
    };
  }

  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const content = data.choices?.[0]?.message?.content;
  if (!content) {
    return { type: "answer", message: "The model returned an empty reply. Try again." };
  }

  let parsedJson: unknown;
  try {
    parsedJson = parseModelJsonContent(content);
  } catch {
    return {
      type: "answer",
      message: "The model returned text that was not valid JSON. Try asking in shorter words.",
    };
  }

  parsedJson = unwrapLlmPayload(parsedJson);
  const parsed = assistantActionSchema.safeParse(parsedJson);
  if (parsed.success) return parsed.data;

  const loose = coercedAnswer(parsedJson);
  if (loose) return loose;

  return {
    type: "answer",
    message:
      "I could not parse the model’s structured reply. Try: list my automations — or a specific run/pause command.",
  };
}

function automationSummary() {
  const automations = listAutomations();
  if (!automations.length) return "You do not have any automations yet.";
  return automations
    .map(
      (automation) =>
        `- ${automation.name} (${automation.id}): ${automation.enabled ? "active" : "paused"}, next ${automation.nextRunAt ?? "n/a"}`,
    )
    .join("\n");
}

export async function handleAssistantMessage(message: string) {
  const action = await llmAction(message);

  if (action.type === "create") {
    const automation = createAutomation(action.automation);
    return {
      reply: `Created "${automation.name}". Next run: ${automation.nextRunAt}. Open Automations to edit or use Run now on that page to test.`,
      automation,
    };
  }

  if (action.type === "update") {
    const automation = updateAutomation(action.id, action.changes);
    if (!automation) return { reply: "I could not find that automation." };
    const keys = Object.keys(action.changes).filter(
      (key) => action.changes[key as keyof typeof action.changes] !== undefined,
    );
    return {
      reply: `Updated "${automation.name}".${keys.length ? ` Changed: ${keys.join(", ")}.` : ""}`,
      automation,
    };
  }

  if (action.type === "run") {
    const result = await runAutomation(action.id);
    return {
      reply: `Ran the automation. ${result.run?.summary ?? "Check the Inbox for the result."}`,
      run: result.run,
      inboxItem: result.inboxItem,
    };
  }

  if (action.type === "list") {
    return { reply: automationSummary() };
  }

  return { reply: action.message };
}
