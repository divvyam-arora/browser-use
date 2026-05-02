import { InboxItem } from "@/components/InboxItem";
import { listInboxItems } from "@/lib/db";

export const dynamic = "force-dynamic";

export default function InboxPage() {
  const items = listInboxItems();

  return (
    <main>
      <div className="mb-6">
        <p className="text-sm font-medium uppercase tracking-[0.25em] text-rose-500">
          Inbox
        </p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-stone-800">Agent results feed</h1>
        <p className="mt-3 max-w-2xl text-stone-500">
          Every completed automation lands here, then gets sent to email as a short summary.
        </p>
      </div>

      <div className="grid gap-4">
        {items.length ? (
          items.map((item) => <InboxItem key={item.id} item={item} />)
        ) : (
          <div className="glass rounded-3xl p-8 text-center text-stone-600">
            Your Inbox is empty. Run an automation to create the first result.
          </div>
        )}
      </div>
    </main>
  );
}
