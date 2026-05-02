import Link from "next/link";
import { Plus } from "lucide-react";
import { AutomationCard } from "@/components/AutomationCard";
import { listAutomations, seedDemoAutomation } from "@/lib/db";

export const dynamic = "force-dynamic";

export default function AutomationsPage() {
  seedDemoAutomation();
  const automations = listAutomations();

  return (
    <main>
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.25em] text-rose-500">
            Automations
          </p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight text-stone-800">Recurring agents</h1>
          <p className="mt-3 text-stone-500">
            Edit, run, pause, and review the browser-agent reminders you have scheduled.
          </p>
        </div>
        <Link
          href="/automations/new"
          className="inline-flex items-center gap-2 rounded-full bg-rose-400 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-rose-500"
        >
          <Plus size={16} />
          New
        </Link>
      </div>

      <div className="grid gap-4">
        {automations.length ? (
          automations.map((automation) => (
            <AutomationCard key={automation.id} automation={automation} />
          ))
        ) : (
          <div className="glass rounded-3xl p-8 text-center text-stone-600">
            No automations yet. Create one from chat or the New button.
          </div>
        )}
      </div>
    </main>
  );
}
