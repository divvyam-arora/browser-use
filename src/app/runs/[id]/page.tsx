import { notFound } from "next/navigation";
import Link from "next/link";
import { LivePreview } from "@/components/LivePreview";
import { RunResult } from "@/components/RunResult";
import { RunTimeline } from "@/components/RunTimeline";
import { getAutomation, getRun } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function RunDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const run = getRun(id);
  if (!run) notFound();

  const automation = getAutomation(run.automationId);

  return (
    <main className="space-y-6">
      <div>
        <p className="text-sm font-medium uppercase tracking-[0.25em] text-rose-500">
          Run detail
        </p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-stone-800">
          {automation?.name ?? "Automation run"}
        </h1>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <LivePreview run={run} />
        <RunTimeline run={run} />
      </div>

      <RunResult run={run} />

      {automation ? (
        <Link
          href={`/automations/${automation.id}`}
          className="inline-flex rounded-full border border-rose-100/90 bg-white/70 px-4 py-2 text-sm text-stone-600 hover:bg-rose-50/80"
        >
          Back to automation
        </Link>
      ) : null}
    </main>
  );
}
