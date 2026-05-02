import "server-only";

import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import type { Automation, AutomationInput, InboxItem, Run } from "@/lib/schemas";
import { nextRunForSchedule } from "@/lib/schedule";

const databasePath =
  process.env.DATABASE_PATH ?? path.join(process.cwd(), "data", "agent-reminders.db");

fs.mkdirSync(path.dirname(databasePath), { recursive: true });

const db = new Database(databasePath);
db.pragma("journal_mode = WAL");

db.exec(`
  CREATE TABLE IF NOT EXISTS automations (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    prompt TEXT NOT NULL,
    urls TEXT NOT NULL DEFAULT '[]',
    schedule TEXT NOT NULL,
    schedule_time TEXT NOT NULL DEFAULT '09:00',
    email TEXT NOT NULL,
    enabled INTEGER NOT NULL DEFAULT 1,
    last_run_at TEXT,
    next_run_at TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS runs (
    id TEXT PRIMARY KEY,
    automation_id TEXT NOT NULL,
    status TEXT NOT NULL,
    output TEXT,
    summary TEXT,
    error TEXT,
    live_url TEXT,
    browser_use_session_id TEXT,
    started_at TEXT NOT NULL,
    completed_at TEXT,
    FOREIGN KEY (automation_id) REFERENCES automations(id)
  );

  CREATE TABLE IF NOT EXISTS inbox_items (
    id TEXT PRIMARY KEY,
    run_id TEXT NOT NULL,
    automation_id TEXT NOT NULL,
    title TEXT NOT NULL,
    summary TEXT NOT NULL,
    status TEXT NOT NULL,
    created_at TEXT NOT NULL,
    read_at TEXT,
    FOREIGN KEY (run_id) REFERENCES runs(id),
    FOREIGN KEY (automation_id) REFERENCES automations(id)
  );
`);

const automationColumns = db.prepare("PRAGMA table_info(automations)").all() as Array<{
  name: string;
}>;
if (!automationColumns.some((column) => column.name === "schedule_time")) {
  db.prepare("ALTER TABLE automations ADD COLUMN schedule_time TEXT NOT NULL DEFAULT '09:00'").run();
}

function mapAutomation(row: Record<string, unknown>): Automation {
  return {
    id: String(row.id),
    name: String(row.name),
    prompt: String(row.prompt),
    urls: JSON.parse(String(row.urls)) as string[],
    schedule: row.schedule as Automation["schedule"],
    scheduleTime: row.schedule_time ? String(row.schedule_time) : "09:00",
    email: String(row.email),
    enabled: Boolean(row.enabled),
    lastRunAt: row.last_run_at ? String(row.last_run_at) : null,
    nextRunAt: row.next_run_at ? String(row.next_run_at) : null,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

function mapRun(row: Record<string, unknown>): Run {
  return {
    id: String(row.id),
    automationId: String(row.automation_id),
    status: row.status as Run["status"],
    output: row.output ? String(row.output) : null,
    summary: row.summary ? String(row.summary) : null,
    error: row.error ? String(row.error) : null,
    liveUrl: row.live_url ? String(row.live_url) : null,
    browserUseSessionId: row.browser_use_session_id
      ? String(row.browser_use_session_id)
      : null,
    startedAt: String(row.started_at),
    completedAt: row.completed_at ? String(row.completed_at) : null,
  };
}

function mapInboxItem(row: Record<string, unknown>): InboxItem {
  return {
    id: String(row.id),
    runId: String(row.run_id),
    automationId: String(row.automation_id),
    title: String(row.title),
    summary: String(row.summary),
    status: row.status as InboxItem["status"],
    createdAt: String(row.created_at),
    readAt: row.read_at ? String(row.read_at) : null,
  };
}

export function listAutomations() {
  return db
    .prepare("SELECT * FROM automations ORDER BY created_at DESC")
    .all()
    .map((row) => mapAutomation(row as Record<string, unknown>));
}

export function getAutomation(id: string) {
  const row = db.prepare("SELECT * FROM automations WHERE id = ?").get(id);
  return row ? mapAutomation(row as Record<string, unknown>) : null;
}

export function createAutomation(input: AutomationInput) {
  const now = new Date().toISOString();
  const automation: Automation = {
    id: crypto.randomUUID(),
    ...input,
    enabled: true,
    lastRunAt: null,
    nextRunAt: nextRunForSchedule(input.schedule, new Date(), input.scheduleTime),
    createdAt: now,
    updatedAt: now,
  };

  db.prepare(
    `INSERT INTO automations
      (id, name, prompt, urls, schedule, schedule_time, email, enabled, last_run_at, next_run_at, created_at, updated_at)
      VALUES (@id, @name, @prompt, @urls, @schedule, @scheduleTime, @email, @enabled, @lastRunAt, @nextRunAt, @createdAt, @updatedAt)`,
  ).run({
    ...automation,
    urls: JSON.stringify(automation.urls),
    scheduleTime: automation.scheduleTime,
    enabled: automation.enabled ? 1 : 0,
  });

  return automation;
}

export function updateAutomation(id: string, input: Partial<AutomationInput> & { enabled?: boolean }) {
  const existing = getAutomation(id);
  if (!existing) return null;

  const updated: Automation = {
    ...existing,
    ...input,
    urls: input.urls ?? existing.urls,
    nextRunAt:
      input.schedule || input.scheduleTime
        ? nextRunForSchedule(
            input.schedule ?? existing.schedule,
            new Date(),
            input.scheduleTime ?? existing.scheduleTime,
          )
        : existing.nextRunAt,
    updatedAt: new Date().toISOString(),
  };

  db.prepare(
    `UPDATE automations
     SET name = @name, prompt = @prompt, urls = @urls, schedule = @schedule,
       schedule_time = @scheduleTime, email = @email, enabled = @enabled,
       next_run_at = @nextRunAt, updated_at = @updatedAt
     WHERE id = @id`,
  ).run({
    ...updated,
    urls: JSON.stringify(updated.urls),
    scheduleTime: updated.scheduleTime,
    enabled: updated.enabled ? 1 : 0,
  });

  return getAutomation(id);
}

export function deleteAutomation(id: string) {
  const existing = getAutomation(id);
  if (!existing) return false;

  const transaction = db.transaction(() => {
    db.prepare("DELETE FROM inbox_items WHERE automation_id = ?").run(id);
    db.prepare("DELETE FROM runs WHERE automation_id = ?").run(id);
    db.prepare("DELETE FROM automations WHERE id = ?").run(id);
  });

  transaction();
  return true;
}

export function updateAutomationRunState(id: string, completedAt: string, nextRunAt: string) {
  db.prepare(
    "UPDATE automations SET last_run_at = ?, next_run_at = ?, updated_at = ? WHERE id = ?",
  ).run(completedAt, nextRunAt, completedAt, id);
}

export function createRun(automationId: string) {
  const run: Run = {
    id: crypto.randomUUID(),
    automationId,
    status: "running",
    output: null,
    summary: null,
    error: null,
    liveUrl: null,
    browserUseSessionId: null,
    startedAt: new Date().toISOString(),
    completedAt: null,
  };

  db.prepare(
    `INSERT INTO runs
      (id, automation_id, status, output, summary, error, live_url, browser_use_session_id, started_at, completed_at)
      VALUES (@id, @automationId, @status, @output, @summary, @error, @liveUrl, @browserUseSessionId, @startedAt, @completedAt)`,
  ).run(run);

  return run;
}

export function completeRun(
  id: string,
  values: Pick<Run, "status" | "output" | "summary" | "error" | "liveUrl" | "browserUseSessionId">,
) {
  const completedAt = new Date().toISOString();
  db.prepare(
    `UPDATE runs
     SET status = @status, output = @output, summary = @summary, error = @error,
       live_url = @liveUrl, browser_use_session_id = @browserUseSessionId, completed_at = @completedAt
     WHERE id = @id`,
  ).run({ id, completedAt, ...values });

  return getRun(id);
}

export function getRun(id: string) {
  const row = db.prepare("SELECT * FROM runs WHERE id = ?").get(id);
  return row ? mapRun(row as Record<string, unknown>) : null;
}

export function listRunsForAutomation(automationId: string) {
  return db
    .prepare("SELECT * FROM runs WHERE automation_id = ? ORDER BY started_at DESC")
    .all(automationId)
    .map((row) => mapRun(row as Record<string, unknown>));
}

export function createInboxItem(input: {
  runId: string;
  automationId: string;
  title: string;
  summary: string;
  status: InboxItem["status"];
}) {
  const item: InboxItem = {
    id: crypto.randomUUID(),
    runId: input.runId,
    automationId: input.automationId,
    title: input.title,
    summary: input.summary,
    status: input.status,
    createdAt: new Date().toISOString(),
    readAt: null,
  };

  db.prepare(
    `INSERT INTO inbox_items
      (id, run_id, automation_id, title, summary, status, created_at, read_at)
      VALUES (@id, @runId, @automationId, @title, @summary, @status, @createdAt, @readAt)`,
  ).run(item);

  return item;
}

export function listInboxItems() {
  return db
    .prepare("SELECT * FROM inbox_items ORDER BY created_at DESC")
    .all()
    .map((row) => mapInboxItem(row as Record<string, unknown>));
}

export function getInboxItem(id: string) {
  const row = db.prepare("SELECT * FROM inbox_items WHERE id = ?").get(id);
  return row ? mapInboxItem(row as Record<string, unknown>) : null;
}

export function deleteInboxItem(id: string) {
  const result = db.prepare("DELETE FROM inbox_items WHERE id = ?").run(id);
  return result.changes > 0;
}

export function listDueAutomations(now = new Date()) {
  return db
    .prepare(
      "SELECT * FROM automations WHERE enabled = 1 AND next_run_at IS NOT NULL AND next_run_at <= ? ORDER BY next_run_at ASC",
    )
    .all(now.toISOString())
    .map((row) => mapAutomation(row as Record<string, unknown>));
}

export function seedDemoAutomation() {
  const count = db.prepare("SELECT COUNT(*) as count FROM automations").get() as {
    count: number;
  };
  if (count.count > 0) return;

  createAutomation({
    name: "Morning page change check",
    prompt:
      "Every morning at 9 AM, check https://news.ycombinator.com and summarize the biggest changes or notable new stories.",
    urls: ["https://news.ycombinator.com"],
    schedule: "every_morning",
    scheduleTime: "09:00",
    email: "you@example.com",
  });
}
