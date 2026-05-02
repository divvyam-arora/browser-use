import type { Run } from "@/lib/schemas";

export function RunResult({ run }: { run: Run }) {
  return (
    <div className="glass rounded-3xl p-5">
      <h2 className="text-xl font-semibold text-stone-800">Final summary</h2>
      <p className="mt-3 whitespace-pre-wrap leading-7 text-stone-600">
        {run.summary ?? "No summary yet."}
      </p>

      {run.error ? (
        <div className="mt-5 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-rose-800">
          {run.error}
        </div>
      ) : null}
    </div>
  );
}
