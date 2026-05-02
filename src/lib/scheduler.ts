import "server-only";

import { listDueAutomations } from "@/lib/db";
import { runAutomation } from "@/lib/runner";

let isRunning = false;

export async function runDueAutomations() {
  if (isRunning) {
    return {
      count: 0,
      skipped: true,
      results: [],
    };
  }

  isRunning = true;
  const due = listDueAutomations();
  const results = [];

  try {
    for (const automation of due) {
      results.push(await runAutomation(automation.id));
    }

    return {
      count: results.length,
      skipped: false,
      results,
    };
  } finally {
    isRunning = false;
  }
}
