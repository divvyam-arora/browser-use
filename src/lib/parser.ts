import type { AutomationInput } from "@/lib/schemas";
import { parseScheduleFromText, parseScheduleTimeFromText } from "@/lib/schedule";

const urlPattern = /https?:\/\/[^\s,]+/gi;

export function extractUrls(text: string) {
  return Array.from(new Set(text.match(urlPattern) ?? [])).map((url) =>
    url.replace(/[).]$/, ""),
  );
}

export function titleFromPrompt(text: string) {
  const compact = text
    .replace(urlPattern, "")
    .replace(/\s+/g, " ")
    .trim();
  const words = compact.split(" ").filter(Boolean).slice(0, 6);
  if (!words.length) return "Agent check";
  return words
    .join(" ")
    .replace(/^every\s+/i, "")
    .replace(/^check\s+/i, "Check ");
}

export function parseAutomationRequest(
  naturalLanguage: string,
  email: string,
): AutomationInput {
  const urls = extractUrls(naturalLanguage);
  const schedule = parseScheduleFromText(naturalLanguage);
  const scheduleTime = parseScheduleTimeFromText(naturalLanguage);

  return {
    name: titleFromPrompt(naturalLanguage),
    prompt: naturalLanguage.trim(),
    urls,
    schedule,
    scheduleTime,
    email,
  };
}
