import { Suspense } from "react";
import { CreateAutomationForm } from "@/components/CreateAutomationForm";

export default function NewAutomationPage() {
  return (
    <main>
      <Suspense
        fallback={
          <div className="glass rounded-3xl p-8 text-center text-stone-500">Loading...</div>
        }
      >
        <CreateAutomationForm />
      </Suspense>
    </main>
  );
}
