"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";

type DeleteButtonProps = {
  endpoint: string;
  label?: string;
  confirmMessage: string;
  className?: string;
};

export function DeleteButton({
  endpoint,
  label = "Delete",
  confirmMessage,
  className,
}: DeleteButtonProps) {
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);

  async function handleDelete() {
    if (isDeleting || !window.confirm(confirmMessage)) return;

    setIsDeleting(true);
    const response = await fetch(endpoint, { method: "DELETE" });
    setIsDeleting(false);

    if (!response.ok) {
      window.alert("Could not delete this item. Please try again.");
      return;
    }

    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={isDeleting}
      className={
        className ??
        "inline-flex items-center gap-2 rounded-full border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50"
      }
    >
      <Trash2 size={15} />
      {isDeleting ? "Deleting..." : label}
    </button>
  );
}
