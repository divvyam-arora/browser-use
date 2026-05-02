import { Bot, CheckCircle2, CircleDot, XCircle } from "lucide-react";
import type { Run } from "@/lib/schemas";
import { formatDateTime } from "@/lib/utils";

export function RunTimeline({ run }: { run: Run }) {
  const failed = run.status === "failed";

  return (
    <div className="glass rounded-3xl p-5">
      <h2 className="text-xl font-semibold text-stone-800">Agent timeline</h2>
      <div className="mt-5 space-y-4">
        <div className="flex gap-3">
          <CircleDot className="mt-1 text-rose-500" size={18} />
          <div>
            <p className="font-medium text-stone-800">Run started</p>
            <p className="text-sm text-stone-500">{formatDateTime(run.startedAt)}</p>
          </div>
        </div>
        <div className="flex gap-3">
          <Bot className="mt-1 text-rose-500" size={18} />
          <div>
            <p className="font-medium text-stone-800">Browser agent executed task</p>
            <p className="text-sm text-stone-500">
              Output was captured and stored in the Inbox.
            </p>
          </div>
        </div>
        <div className="flex gap-3">
          {failed ? (
            <XCircle className="mt-1 text-rose-500" size={18} />
          ) : (
            <CheckCircle2 className="mt-1 text-emerald-500" size={18} />
          )}
          <div>
            <p className="font-medium text-stone-800">{failed ? "Run failed" : "Run completed"}</p>
            <p className="text-sm text-stone-500">
              {run.completedAt ? formatDateTime(run.completedAt) : "Still running"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
