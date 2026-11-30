// The Delete button for one match, used in two places:
// - the dashboard's "Recent matches" rows: a small trash icon;
// - the result page: a labelled "Delete match" button.
// A Client Component, because it handles a click and shows a confirmation.
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { TrashIcon } from "./icons";
import { button } from "./ui";

type Props = {
  matchId: string;
  jobTitle: string; // for the confirmation message and the screen-reader label
  variant: "icon" | "button";
  // Where to go after deleting. Leave it out to stay and refresh the page
  // (the dashboard). The result page passes "/dashboard", because the page
  // it's on no longer exists once its match is deleted.
  goTo?: string;
};

export function DeleteMatchButton({ matchId, jobTitle, variant, goTo }: Props) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  async function handleClick() {
    // Only this match is deleted, not the CV; and it doesn't give back one of
    // today's matches (see match_usage in schema.ts), so we say so.
    if (!confirm(`Delete the match for "${jobTitle}"? This can't be undone, and it still counts toward today's limit.`)) {
      return;
    }
    setError(null);
    setIsPending(true);

    const response = await fetch(`/api/match/${matchId}`, { method: "DELETE" });

    if (!response.ok) {
      setIsPending(false);
      setError("Couldn't delete. Try again.");
      return;
    }
    if (goTo) {
      // replace (not push): the deleted result page is removed from the
      // browser history, so Back doesn't lead to a "not found" page.
      router.replace(goTo);
    } else {
      setIsPending(false);
      router.refresh(); // re-render on the server, so the row disappears
    }
  }

  const errorText = error && (
    <p role="alert" className="text-xs text-bad">
      {error}
    </p>
  );

  if (variant === "button") {
    return (
      <div className="flex flex-col gap-1">
        <button type="button" onClick={handleClick} disabled={isPending} className={button.danger}>
          <TrashIcon className="h-4 w-4" />
          {isPending ? "Deleting…" : "Delete match"}
        </button>
        {errorText}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={handleClick}
        disabled={isPending}
        aria-label={`Delete the match for ${jobTitle}`}
        title="Delete"
        className="grid h-10 w-10 place-items-center rounded-xl text-muted transition hover:bg-bad-soft hover:text-bad disabled:opacity-50"
      >
        <TrashIcon className={`h-4.5 w-4.5 ${isPending ? "animate-pulse" : ""}`} />
      </button>
      {errorText}
    </div>
  );
}
