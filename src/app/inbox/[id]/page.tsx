import Link from "next/link";
import { notFound } from "next/navigation";
import { RunResult } from "@/components/RunResult";
import { getInboxItem, getRun } from "@/lib/db";
import { formatDateTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function InboxDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const item = getInboxItem(id);
  if (!item) notFound();

  const run = getRun(item.runId);

  return (
    <main className="space-y-6">
      <section className="glass rounded-[2rem] p-8">
        <p className="text-sm font-medium uppercase tracking-[0.25em] text-rose-500">
          Inbox item
        </p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-stone-800">{item.title}</h1>
        <p className="mt-3 text-sm text-stone-500">{formatDateTime(item.createdAt)}</p>
        <p className="mt-5 max-w-3xl whitespace-pre-wrap leading-7 text-stone-600">
          {item.summary}
        </p>
      </section>

      {run ? <RunResult run={run} /> : null}

      <div className="flex gap-3">
        {run ? (
          <Link
            href={`/runs/${run.id}`}
            className="rounded-full bg-rose-400 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-rose-500"
          >
            View full run
          </Link>
        ) : null}
        <Link
          href="/inbox"
          className="rounded-full border border-rose-100/90 bg-white/70 px-4 py-2 text-sm text-stone-600 hover:bg-rose-50/80"
        >
          Back to Inbox
        </Link>
      </div>
    </main>
  );
}
