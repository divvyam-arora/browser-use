"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Play } from "lucide-react";

export function RunButton({ automationId }: { automationId: string }) {
  const router = useRouter();
  const [isRunning, setIsRunning] = useState(false);

  async function runNow() {
    setIsRunning(true);
    const response = await fetch("/api/runs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ automationId }),
    });
    const data = (await response.json()) as { run?: { id: string } };
    setIsRunning(false);

    if (data.run?.id) {
      router.push(`/runs/${data.run.id}`);
      router.refresh();
    }
  }

  return (
    <button
      onClick={runNow}
      disabled={isRunning}
      className="inline-flex items-center gap-2 rounded-full bg-rose-400 px-5 py-3 font-semibold text-white shadow-sm hover:bg-rose-500 disabled:opacity-60"
    >
      <Play size={17} />
      {isRunning ? "Running..." : "Run now"}
    </button>
  );
}
