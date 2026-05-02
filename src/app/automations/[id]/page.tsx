import Link from "next/link";
import { notFound } from "next/navigation";
import { Inbox, Mail, Timer } from "lucide-react";
import { AutomationEditForm } from "@/components/AutomationEditForm";
import { RunButton } from "@/components/RunButton";
import { getAutomation, listRunsForAutomation } from "@/lib/db";
import { formatScheduleLabel } from "@/lib/schedule";
import { formatDateTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AutomationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const automation = getAutomation(id);
  if (!automation) notFound();

  const runs = listRunsForAutomation(automation.id);

  return (
    <main className="space-y-6">
      <section className="glass rounded-[2rem] p-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.25em] text-rose-500">
              Automation
            </p>
            <h1 className="mt-3 text-4xl font-semibold tracking-tight text-stone-800">
              {automation.name}
            </h1>
            <p className="mt-4 max-w-3xl leading-7 text-stone-600">{automation.prompt}</p>
          </div>
          <RunButton automationId={automation.id} />
        </div>

        <div className="mt-8 grid gap-3 md:grid-cols-3">
          <div className="rounded-2xl border border-rose-100/80 bg-rose-50/40 p-4">
            <Timer className="text-rose-500" size={18} />
            <p className="mt-3 text-sm text-stone-500">Schedule</p>
            <p className="font-medium text-stone-800">
              {formatScheduleLabel(automation.schedule, automation.scheduleTime)}
            </p>
          </div>
          <div className="rounded-2xl border border-rose-100/80 bg-rose-50/40 p-4">
            <Inbox className="text-rose-500" size={18} />
            <p className="mt-3 text-sm text-stone-500">Next run</p>
            <p className="font-medium text-stone-800">{formatDateTime(automation.nextRunAt)}</p>
          </div>
          <div className="rounded-2xl border border-rose-100/80 bg-rose-50/40 p-4">
            <Mail className="text-rose-500" size={18} />
            <p className="mt-3 text-sm text-stone-500">Email summary</p>
            <p className="font-medium text-stone-800">{automation.email}</p>
          </div>
        </div>
      </section>

      <AutomationEditForm automation={automation} />

      <section>
        <h2 className="mb-4 text-2xl font-semibold text-stone-800">Run history</h2>
        <div className="grid gap-3">
          {runs.length ? (
            runs.map((run) => (
              <Link
                key={run.id}
                href={`/runs/${run.id}`}
                className="glass flex items-center justify-between gap-4 rounded-3xl p-5 transition hover:bg-white/85"
              >
                <div>
                  <p className="font-medium capitalize text-stone-800">{run.status}</p>
                  <p className="mt-1 text-sm text-stone-500">{formatDateTime(run.startedAt)}</p>
                </div>
                <p className="max-w-xl truncate text-stone-600">{run.summary ?? "No summary yet"}</p>
              </Link>
            ))
          ) : (
            <div className="glass rounded-3xl p-6 text-stone-600">
              No runs yet. Use Run now to test this automation.
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
