import type { Run } from "@/lib/schemas";

export function LivePreview({ run }: { run: Run }) {
  if (run.liveUrl) {
    return (
      <iframe
        src={run.liveUrl}
        className="aspect-video w-full rounded-3xl border border-rose-100/90 shadow-sm"
        allow="autoplay"
      />
    );
  }

  return (
    <div className="glass flex aspect-video items-center justify-center rounded-3xl p-8 text-center">
      <div>
        <p className="text-xl font-semibold text-stone-800">Live preview unavailable</p>
        <p className="mt-2 max-w-md text-stone-500">
          Browser Use returns live URLs for active browser sessions. Completed runs still keep
          the summary and output here.
        </p>
      </div>
    </div>
  );
}
