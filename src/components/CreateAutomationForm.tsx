"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { parseAutomationRequest } from "@/lib/parser";
import { scheduleLabels } from "@/lib/schedule";
import type { AutomationInput, ScheduleOption } from "@/lib/schemas";
import { ConfirmationCard } from "@/components/ConfirmationCard";

const inputClass =
  "rounded-2xl border border-rose-100/90 bg-white/90 px-4 py-3 text-stone-800 outline-none ring-rose-200/40 placeholder:text-stone-400 focus:ring-2";

export function CreateAutomationForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [naturalLanguage, setNaturalLanguage] = useState(
    params.get("prompt") ??
      "Every Monday at 9 AM, check these URLs and tell me what changed.",
  );
  const [email, setEmail] = useState("you@example.com");
  const [isSaving, setIsSaving] = useState(false);
  const parsed = useMemo(
    () => parseAutomationRequest(naturalLanguage, email),
    [naturalLanguage, email],
  );
  const [draft, setDraft] = useState<AutomationInput>(parsed);

  function refreshDraft() {
    setDraft(parseAutomationRequest(naturalLanguage, email));
  }

  async function saveAutomation() {
    setIsSaving(true);
    const response = await fetch("/api/automations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(draft),
    });

    if (!response.ok) {
      setIsSaving(false);
      alert("Could not create automation. Check the fields and try again.");
      return;
    }

    const data = (await response.json()) as { automation: { id: string } };
    router.push(`/automations/${data.automation.id}`);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
      <div className="glass rounded-[2rem] p-6">
        <p className="text-sm font-medium uppercase tracking-[0.25em] text-rose-500">
          Create automation
        </p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-stone-800">
          Tell your agent what to remember.
        </h1>
        <p className="mt-3 text-stone-500">
          Start in plain English. We turn the request into a simple scheduled browser task.
        </p>

        <label className="mt-8 block text-sm font-medium text-stone-700">
          Natural-language reminder
        </label>
        <textarea
          value={naturalLanguage}
          onChange={(event) => setNaturalLanguage(event.target.value)}
          onBlur={refreshDraft}
          rows={7}
          className={`mt-2 w-full resize-none rounded-3xl ${inputClass} p-5`}
        />

        <label className="mt-5 block text-sm font-medium text-stone-700">Notification email</label>
        <input
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            setDraft((current) => ({ ...current, email: event.target.value }));
          }}
          className={`mt-2 w-full ${inputClass}`}
        />

        <div className="mt-5 grid gap-3 md:grid-cols-3">
          <input
            value={draft.name}
            onChange={(event) => setDraft((current) => ({ ...current, name: event.target.value }))}
            className={inputClass}
            placeholder="Automation name"
          />
          <select
            value={draft.schedule}
            onChange={(event) =>
              setDraft((current) => ({
                ...current,
                schedule: event.target.value as ScheduleOption,
              }))
            }
            className={inputClass}
          >
            {Object.entries(scheduleLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          <input
            type="time"
            value={draft.scheduleTime}
            onChange={(event) =>
              setDraft((current) => ({
                ...current,
                scheduleTime: event.target.value,
              }))
            }
            className={inputClass}
            aria-label="Send time"
          />
        </div>

        <button
          onClick={saveAutomation}
          disabled={isSaving}
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-rose-400 px-5 py-3 font-semibold text-white shadow-sm hover:bg-rose-500 disabled:opacity-60"
        >
          {isSaving ? "Saving..." : "Save automation"}
          <ArrowRight size={17} />
        </button>
      </div>

      <ConfirmationCard automation={draft} />
    </div>
  );
}
