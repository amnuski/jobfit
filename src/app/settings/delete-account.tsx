// The "Delete my account" form on /settings. A Client Component: it reacts to
// typing and clicks. To avoid deleting by accident, the button only works
// after you type DELETE, like many sites (GitHub, Vercel) do.
"use client";

import { useState, type SubmitEvent } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { button, field } from "@/components/ui";

// The word to type. A constant, so the label, the check and the placeholder
// can never disagree.
const CONFIRM_WORD = "DELETE";

export function DeleteAccount() {
  const router = useRouter();
  const [typed, setTyped] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  // Exact match, case included: "delete" doesn't count. Typing it in capitals
  // is a small extra moment to think.
  const confirmed = typed === CONFIRM_WORD;

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault(); // stop the browser reloading the page itself
    if (!confirmed) return; // pressing Enter with the wrong word does nothing
    setError(null);
    setIsPending(true);

    // POSTs to /api/auth/delete-user. The server works out WHO to delete from
    // the session cookie, never from anything we send, so nobody can delete
    // another person's account. It also clears the cookie, so we're signed out.
    const { error: deleteError } = await authClient.deleteUser();

    if (deleteError) {
      setIsPending(false);
      // Better Auth refuses if you signed in more than 24 hours ago (see
      // auth.ts). Tell the person how to fix that, not just "failed".
      setError(
        deleteError.code === "SESSION_EXPIRED"
          ? "For your safety, this needs a recent sign-in. Sign out, sign in again, then delete your account."
          : "Couldn't delete your account. Please try again.",
      );
      return;
    }

    // replace (not push): Back can't return to the settings of an account that
    // no longer exists. refresh() makes the header show "Sign in" again.
    router.replace("/");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-4">
      <label className="flex flex-col gap-1.5 text-sm font-medium">
        Type {CONFIRM_WORD} to confirm
        <input
          type="text"
          value={typed}
          onChange={(event) => setTyped(event.target.value)}
          placeholder={CONFIRM_WORD}
          // Phones would otherwise suggest words or capitalise oddly.
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          className={`${field} max-w-xs`}
        />
      </label>
      <button type="submit" disabled={!confirmed || isPending} className={button.danger}>
        {isPending ? "Deleting…" : "Delete my account"}
      </button>
      {/* role="alert" makes screen readers read the error out loud. */}
      {error && (
        <p role="alert" className="text-sm text-bad">
          {error}
        </p>
      )}
    </form>
  );
}
