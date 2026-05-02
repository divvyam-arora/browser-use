import { Mail, ShieldCheck, Timer } from "lucide-react";
import type { AutomationInput } from "@/lib/schemas";
import { formatScheduleLabel } from "@/lib/schedule";

export function ConfirmationCard({ automation }: { automation: AutomationInput }) {
  return (
    <div className="glass rounded-3xl p-5">
      <p className="text-sm font-medium uppercase tracking-[0.25em] text-rose-500">
        Confirmation
      </p>
      <h2 className="mt-3 text-2xl font-semibold text-stone-800">{automation.name}</h2>
      <p className="mt-3 leading-7 text-stone-600">{automation.prompt}</p>

      <div className="mt-6 grid gap-3">
        <div className="flex gap-3 rounded-2xl border border-rose-100/80 bg-rose-50/40 p-4">
          <Timer className="mt-0.5 text-rose-500" size={18} />
          <div>
            <p className="text-sm text-stone-500">Schedule</p>
            <p className="font-medium text-stone-800">
              {formatScheduleLabel(automation.schedule, automation.scheduleTime)}
            </p>
          </div>
        </div>
        <div className="flex gap-3 rounded-2xl border border-rose-100/80 bg-rose-50/40 p-4">
          <Mail className="mt-0.5 text-rose-500" size={18} />
          <div>
            <p className="text-sm text-stone-500">Email summary</p>
            <p className="font-medium text-stone-800">{automation.email}</p>
          </div>
        </div>
        <div className="flex gap-3 rounded-2xl border border-rose-100/80 bg-rose-50/40 p-4">
          <ShieldCheck className="mt-0.5 text-rose-500" size={18} />
          <div>
            <p className="text-sm text-stone-500">Targets</p>
            <p className="font-medium text-stone-800">
              {automation.urls.length ? automation.urls.join(", ") : "Agent will infer from task"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
