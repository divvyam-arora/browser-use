import { AssistantChat } from "@/components/AssistantChat";
import { HomeHero } from "@/components/HomeHero";
import { seedDemoAutomation } from "@/lib/db";

export const dynamic = "force-dynamic";

export default function Home() {
  seedDemoAutomation();

  return (
    <main className="relative z-10 flex flex-1 flex-col pb-12 pt-2 md:min-h-[calc(100vh-7rem)] md:pb-16 md:pt-4">
      <div
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
        aria-hidden
      >
        <div className="absolute -left-32 top-24 h-[28rem] w-[28rem] rounded-full bg-gradient-to-tr from-rose-200/50 via-amber-100/40 to-transparent blur-3xl" />
        <div className="absolute -right-24 top-40 h-[26rem] w-[26rem] rounded-full bg-gradient-to-bl from-sky-200/45 via-violet-100/35 to-transparent blur-3xl" />
        <div className="absolute bottom-0 left-1/3 h-72 w-72 -translate-x-1/2 rounded-full bg-gradient-to-t from-emerald-200/30 to-transparent blur-3xl" />
      </div>

      <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-stretch justify-center gap-8 md:gap-10">
        <div className="w-full">
          <HomeHero />
        </div>
        <div className="w-full">
          <AssistantChat />
        </div>
      </div>
    </main>
  );
}
