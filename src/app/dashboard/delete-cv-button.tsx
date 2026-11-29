// The Delete button shown next to each CV. A Client Component, because it
// handles a click and shows a confirmation dialog in the browser.
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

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
      setError("Couldn't delete this CV. Please try again.");
      return;
    }
    // Re-render the dashboard on the server, so the deleted CV disappears.
    router.refresh();
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        onClick={handleClick}
        disabled={isPending}
        className="rounded border border-red-600 px-3 py-1 text-sm text-red-600 disabled:opacity-50"
      >
        {isPending ? "Deleting…" : "Delete"}
      </button>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
