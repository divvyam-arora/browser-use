import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { DeleteButton } from "@/components/DeleteButton";
import type { Automation } from "@/lib/schemas";
import { formatScheduleLabel } from "@/lib/schedule";
import { formatDateTime, truncate } from "@/lib/utils";

export function AutomationCard({ automation }: { automation: Automation }) {
  return (
    <article className="glass rounded-3xl p-5 transition hover:-translate-y-0.5 hover:bg-white/85">
      <div className="flex items-start justify-between gap-4">
        <div>
          <Link href={`/automations/${automation.id}`} className="text-xl font-semibold text-stone-800">
            {automation.name}
          </Link>
          <p className="mt-2 text-sm leading-6 text-stone-500">{truncate(automation.prompt, 150)}</p>
        </div>
        <span className="rounded-full border border-emerald-200/80 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
          {automation.enabled ? "Active" : "Paused"}
        </span>
      </div>

      <div className="mt-6 grid gap-3 text-sm text-stone-700 md:grid-cols-3">
        <div className="rounded-2xl border border-rose-100/80 bg-rose-50/40 p-3">
          <p className="text-stone-500">Schedule</p>
          <p className="mt-1 font-medium text-stone-800">
            {formatScheduleLabel(automation.schedule, automation.scheduleTime)}
          </p>
        </div>
        <div className="rounded-2xl border border-rose-100/80 bg-rose-50/40 p-3">
          <p className="text-stone-500">Next run</p>
          <p className="mt-1 font-medium text-stone-800">{formatDateTime(automation.nextRunAt)}</p>
        </div>
        <div className="rounded-2xl border border-rose-100/80 bg-rose-50/40 p-3">
          <p className="text-stone-500">Last result</p>
          <p className="mt-1 font-medium text-stone-800">{formatDateTime(automation.lastRunAt)}</p>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        <Link
          href={`/automations/${automation.id}`}
          className="inline-flex items-center gap-2 rounded-full bg-rose-400 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-rose-500"
        >
          <ExternalLink size={15} />
          Open
        </Link>
        <DeleteButton
          endpoint={`/api/automations/${automation.id}`}
          confirmMessage={`Delete "${automation.name}" and its run history?`}
        />
      </div>
    </article>
  );
}
