import Link from "next/link";
import { CheckCircle2, ExternalLink, XCircle } from "lucide-react";
import { DeleteButton } from "@/components/DeleteButton";
import type { InboxItem as InboxItemType } from "@/lib/schemas";
import { formatDateTime, truncate } from "@/lib/utils";

export function InboxItem({ item }: { item: InboxItemType }) {
  const isFailed = item.status === "failed";

  return (
    <article className="glass flex gap-4 rounded-3xl p-5 transition hover:-translate-y-0.5 hover:bg-white/85">
      <span
        className={`mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
          isFailed ? "bg-rose-100 text-rose-600" : "bg-emerald-50 text-emerald-600"
        }`}
      >
        {isFailed ? <XCircle size={20} /> : <CheckCircle2 size={20} />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center justify-between gap-4">
          <Link href={`/inbox/${item.id}`} className="truncate text-lg font-semibold text-stone-800">
            {item.title}
          </Link>
          <span className="shrink-0 text-sm text-stone-500">{formatDateTime(item.createdAt)}</span>
        </span>
        <span className="mt-2 block leading-6 text-stone-600">
          {truncate(item.summary, 180)}
        </span>
        <span className="mt-4 flex flex-wrap gap-2">
          <Link
            href={`/inbox/${item.id}`}
            className="inline-flex items-center gap-2 rounded-full bg-rose-400 px-3.5 py-1.5 text-sm font-semibold text-white shadow-sm hover:bg-rose-500"
          >
            <ExternalLink size={15} />
            Open
          </Link>
          <DeleteButton
            endpoint={`/api/inbox/${item.id}`}
            confirmMessage={`Delete inbox item "${item.title}"?`}
            className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-rose-50 px-3.5 py-1.5 text-sm font-semibold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50"
          />
        </span>
      </span>
    </article>
  );
}
