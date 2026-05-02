import { z } from "zod";

export const scheduleOptions = [
  "every_morning",
  "weekdays_morning",
  "monday_morning",
  "weekly",
  "daily",
] as const;

export const automationInputSchema = z.object({
  name: z.string().min(2, "Give this automation a short name."),
  prompt: z.string().min(12, "Describe what the agent should do."),
  urls: z.array(z.string().url()).default([]),
  schedule: z.enum(scheduleOptions),
  scheduleTime: z.string().regex(/^\d{2}:\d{2}$/, "Use HH:mm time.").default("09:00"),
  email: z.string().email("Add a valid notification email."),
});

export const createAutomationSchema = z.object({
  naturalLanguage: z.string().min(12),
  email: z.string().email(),
  parsed: automationInputSchema,
});

export type ScheduleOption = (typeof scheduleOptions)[number];
export type AutomationInput = z.infer<typeof automationInputSchema>;

export type Automation = {
  id: string;
  name: string;
  prompt: string;
  urls: string[];
  schedule: ScheduleOption;
  scheduleTime: string;
  email: string;
  enabled: boolean;
  lastRunAt: string | null;
  nextRunAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type RunStatus = "queued" | "running" | "completed" | "failed";

export type Run = {
  id: string;
  automationId: string;
  status: RunStatus;
  output: string | null;
  summary: string | null;
  error: string | null;
  liveUrl: string | null;
  browserUseSessionId: string | null;
  startedAt: string;
  completedAt: string | null;
};

export type InboxItem = {
  id: string;
  runId: string;
  automationId: string;
  title: string;
  summary: string;
  status: RunStatus;
  createdAt: string;
  readAt: string | null;
};
