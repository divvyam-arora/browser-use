import type { ScheduleOption } from "@/lib/schemas";

export const scheduleLabels: Record<ScheduleOption, string> = {
  every_morning: "Every morning",
  weekdays_morning: "Weekdays",
  monday_morning: "Mondays",
  weekly: "Weekly",
  daily: "Daily",
};

function parseScheduleTime(scheduleTime = "09:00") {
  const [hours = "9", minutes = "0"] = scheduleTime.split(":");
  return {
    hours: Number(hours),
    minutes: Number(minutes),
  };
}

export function formatTime(scheduleTime = "09:00") {
  const { hours, minutes } = parseScheduleTime(scheduleTime);
  return new Intl.DateTimeFormat("en", {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(2000, 0, 1, hours, minutes));
}

export function formatScheduleLabel(schedule: ScheduleOption, scheduleTime = "09:00") {
  return `${scheduleLabels[schedule]} at ${formatTime(scheduleTime)}`;
}

export function nextRunForSchedule(
  schedule: ScheduleOption,
  from = new Date(),
  scheduleTime = "09:00",
) {
  const next = new Date(from);
  const { hours, minutes } = parseScheduleTime(scheduleTime);

  if (schedule === "daily" || schedule === "every_morning") {
    next.setHours(hours, minutes, 0, 0);
    if (next <= from) next.setDate(next.getDate() + 1);
    return next.toISOString();
  }

  if (schedule === "weekdays_morning") {
    next.setHours(hours, minutes, 0, 0);
    if (next <= from) next.setDate(next.getDate() + 1);
    while (next.getDay() === 0 || next.getDay() === 6) {
      next.setDate(next.getDate() + 1);
    }
    return next.toISOString();
  }

  if (schedule === "monday_morning" || schedule === "weekly") {
    next.setHours(hours, minutes, 0, 0);
    const daysUntilMonday = (8 - next.getDay()) % 7;
    next.setDate(next.getDate() + daysUntilMonday);
    if (next <= from) next.setDate(next.getDate() + 7);
    return next.toISOString();
  }

  return next.toISOString();
}

export function parseScheduleFromText(text: string): ScheduleOption {
  const lower = text.toLowerCase();
  if (lower.includes("weekday")) return "weekdays_morning";
  if (lower.includes("monday")) return "monday_morning";
  if (lower.includes("weekly") || lower.includes("every week")) return "weekly";
  if (lower.includes("daily") || lower.includes("every day")) return "daily";
  return "every_morning";
}

export function parseScheduleTimeFromText(text: string) {
  const match = text.match(/\bat\s+(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\b/i);
  if (!match) return "09:00";

  let hours = Number(match[1]);
  const minutes = Number(match[2] ?? "0");
  const meridiem = match[3]?.toLowerCase();

  if (meridiem === "pm" && hours < 12) hours += 12;
  if (meridiem === "am" && hours === 12) hours = 0;
  if (hours > 23 || minutes > 59) return "09:00";

  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}
