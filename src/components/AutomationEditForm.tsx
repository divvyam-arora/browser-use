"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Save } from "lucide-react";
import type { Automation, ScheduleOption } from "@/lib/schemas";
import { scheduleLabels } from "@/lib/schedule";

const inputClass =
  "rounded-2xl border border-rose-100/90 bg-white/90 px-4 py-3 text-stone-800 outline-none ring-rose-200/40 placeholder:text-stone-400 focus:ring-2";

export function AutomationEditForm({ automation }: { automation: Automation }) {
  const router = useRouter();
  const [name, setName] = useState(automation.name);
  const [prompt, setPrompt] = useState(automation.prompt);
  const [urls, setUrls] = useState(automation.urls.join("\n"));
  const [schedule, setSchedule] = useState<ScheduleOption>(automation.schedule);
  const [scheduleTime, setScheduleTime] = useState(automation.scheduleTime);
  const [email, setEmail] = useState(automation.email);
  const [enabled, setEnabled] = useState(automation.enabled);
  const [isSaving, setIsSaving] = useState(false);

  async function save() {
    setIsSaving(true);
    const response = await fetch(`/api/automations/${automation.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        prompt,
        urls: urls
          .split(/\s+/)
          .map((url) => url.trim())
          .filter(Boolean),
        schedule,
        scheduleTime,
        email,
        enabled,
      }),
    });
    setIsSaving(false);

    if (!response.ok) {
      alert("Could not save automation.");
      return;
    }

    router.refresh();
  }

  return (
    <section className="glass rounded-[2rem] p-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.25em] text-rose-500">
            Edit automation
          </p>
          <h2 className="mt-2 text-2xl font-semibold text-stone-800">Tune what the agent does</h2>
        </div>
        <label className="flex items-center gap-2 rounded-full border border-rose-100/90 bg-white/70 px-3 py-2 text-sm text-stone-600">
          <input
            type="checkbox"
            checked={enabled}
            onChange={(event) => setEnabled(event.target.checked)}
          />
          Active
        </label>
      </div>

      <div className="mt-6 grid gap-4">
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          className={inputClass}
          placeholder="Automation name"
        />
        <textarea
          value={prompt}
          onChange={(event) => setPrompt(event.target.value)}
          rows={5}
          className={`resize-none ${inputClass}`}
          placeholder="What should the browser agent do?"
        />
        <textarea
          value={urls}
          onChange={(event) => setUrls(event.target.value)}
          rows={3}
          className={`resize-none ${inputClass}`}
          placeholder="Target URLs, one per line"
        />
        <div className="grid gap-4 md:grid-cols-3">
          <select
            value={schedule}
            onChange={(event) => setSchedule(event.target.value as ScheduleOption)}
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
            value={scheduleTime}
            onChange={(event) => setScheduleTime(event.target.value)}
            className={inputClass}
            aria-label="Send time"
          />
          <input
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className={inputClass}
            placeholder="Notification email"
          />
        </div>
      </div>

      <button
        onClick={save}
        disabled={isSaving}
        className="mt-5 inline-flex items-center gap-2 rounded-full bg-rose-400 px-5 py-3 font-semibold text-white shadow-sm hover:bg-rose-500 disabled:opacity-60"
      >
        <Save size={17} />
        {isSaving ? "Saving..." : "Save changes"}
      </button>
    </section>
  );
}
