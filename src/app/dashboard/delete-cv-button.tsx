// The Delete button shown next to each CV: a small trash icon. A Client
// Component, because it handles a click and shows a confirmation dialog.
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { TrashIcon } from "@/components/icons";

// Props: which CV to delete, and its name for the confirmation message.
export function DeleteCvButton({ cvId, fileName }: { cvId: string; fileName: string }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  async function handleClick() {
    // confirm() shows the browser's built-in OK/Cancel box and returns true
    // for OK. Deleting can't be undone, so we ask first.
    // Its matches are deleted too (cascade in the database, Step 5), so say so.
    if (!confirm(`Delete "${fileName}" and all its matches? This can't be undone.`)) {
      return;
    }
    setError(null);
    setIsPending(true);

    // The CV's id goes in the URL: DELETE /api/cv/<id>.
    const response = await fetch(`/api/cv/${cvId}`, { method: "DELETE" });

    setIsPending(false);
    if (!response.ok) {
      setError("Couldn't delete. Try again.");
      return;
    }
    // Re-render the dashboard on the server, so the deleted CV disappears.
    router.refresh();
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={handleClick}
        disabled={isPending}
        // An icon-only button needs a text label for screen readers.
        aria-label={`Delete ${fileName}`}
        title="Delete"
        // h-10 w-10 = 40 x 40 px: comfortable to tap with a thumb.
        className="grid h-10 w-10 place-items-center rounded-xl text-muted transition hover:bg-bad-soft hover:text-bad disabled:opacity-50"
      >
        <TrashIcon className={`h-4.5 w-4.5 ${isPending ? "animate-pulse" : ""}`} />
      </button>
      {error && (
        <p role="alert" className="text-xs text-bad">
          {error}
        </p>
      )}
    </div>
  );
}
