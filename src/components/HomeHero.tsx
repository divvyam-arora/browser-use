export function HomeHero() {
  return (
    <div className="relative w-full space-y-6 text-center md:space-y-7">
      <div className="space-y-4">
        <h1 className="font-display text-[2.35rem] font-normal leading-[1.08] tracking-tight text-stone-900 md:text-5xl md:leading-[1.06] lg:text-[3.2rem]">
          Browser work that runs{" "}
          <span className="bg-gradient-to-r from-rose-500 via-amber-500 to-violet-600 bg-clip-text font-medium text-transparent">
            while you live.
          </span>
        </h1>
        <p className="mx-auto max-w-xl text-base leading-relaxed text-stone-600 md:text-lg">
          Schedule agents, skim results in your inbox, and steer everything from one calm
          conversation.
        </p>
      </div>

      <p className="mx-auto max-w-lg text-xs leading-relaxed text-stone-500 md:text-sm">
        Tip: open{" "}
        <span className="font-semibold text-stone-700">Automations</span> for the full list, or{" "}
        <span className="font-semibold text-stone-700">Inbox</span> for completed runs.
      </p>
    </div>
  );
}
