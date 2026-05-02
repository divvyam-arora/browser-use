"use client";

import { useEffect } from "react";

const intervalMs = 30_000;

export function SchedulerHeartbeat() {
  useEffect(() => {
    let isStopped = false;
    let isChecking = false;

    async function checkDueAutomations() {
      if (isStopped || isChecking || document.visibilityState === "hidden") return;

      isChecking = true;
      try {
        await fetch("/api/cron", {
          method: "POST",
          cache: "no-store",
        });
      } catch {
        // The next interval will retry; scheduled work should not interrupt the UI.
      } finally {
        isChecking = false;
      }
    }

    void checkDueAutomations();
    const interval = window.setInterval(() => void checkDueAutomations(), intervalMs);

    return () => {
      isStopped = true;
      window.clearInterval(interval);
    };
  }, []);

  return null;
}
