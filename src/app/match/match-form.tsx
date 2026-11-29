// The match form: choose a CV, paste a job description, click Compare.
// A Client Component, because it reacts to typing (the character counter)
// and shows a waiting message while Gemini works.
"use client";

import { useState, type SubmitEvent } from "react";
import { useRouter } from "next/navigation";
// limits.ts has no server code, so the browser may import it.
import {
  MAX_JOB_DESCRIPTION_LENGTH,
  MAX_MATCHES_PER_DAY,
  MIN_JOB_DESCRIPTION_LENGTH,
} from "@/lib/match/limits";

type Props = {
  cvs: { id: string; fileName: string }[];
  matchesLeft: number;
};

export function MatchForm({ cvs, matchesLeft }: Props) {
  const router = useRouter();
  // "Controlled" inputs: React state holds the current value, and the input
  // shows it. That lets us show a live character count and check the length.
  const [cvId, setCvId] = useState(cvs[0].id); // first CV selected by default
  const [jobDescription, setJobDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  const length = jobDescription.trim().length;
  const isTooShort = length < MIN_JOB_DESCRIPTION_LENGTH;
  const isOutOfMatches = matchesLeft === 0;

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsPending(true);

    // This time the body is JSON (just text, no file), so we turn the object
    // into a JSON string and say so in the Content-Type header.
    const response = await fetch("/api/match", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cvId, jobDescription }),
    });
    // Both replies (success and error) are JSON; `null` if they aren't (e.g.
    // a host's timeout page).
    const body: { id?: string; error?: string } | null = await response.json().catch(() => null);

    if (!response.ok || !body?.id) {
      setIsPending(false);
      setError(body?.error ?? "Something went wrong. Please try again.");
      return;
    }
    // Go to the new result page. isPending stays true until it loads, so the
    // button can't be clicked twice.
    router.push(`/match/${body.id}`);
  }

  return (
    <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-5">
      <label className="flex flex-col gap-1">
        CV
        {/* onChange runs on every change; event.target.value is the new
            value, which we store in state. */}
        <select
          value={cvId}
          onChange={(event) => setCvId(event.target.value)}
          className="rounded border bg-background px-3 py-2"
        >
          {cvs.map((cv) => (
            <option key={cv.id} value={cv.id}>
              {cv.fileName}
            </option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-1">
        Job description
        <textarea
          value={jobDescription}
          onChange={(event) => setJobDescription(event.target.value)}
          // maxLength stops typing or pasting past the limit.
          maxLength={MAX_JOB_DESCRIPTION_LENGTH}
          rows={14}
          placeholder="Paste the whole job ad here: the role, the requirements and the nice-to-haves."
          className="rounded border px-3 py-2"
        />
        <span className="text-sm text-zinc-500">
          {/* toLocaleString() adds thousands separators: 15000 → 15,000 */}
          {length.toLocaleString()} / {MAX_JOB_DESCRIPTION_LENGTH.toLocaleString()} characters
          {isTooShort && length > 0 && ` (at least ${MIN_JOB_DESCRIPTION_LENGTH})`}
        </span>
      </label>

      <p className="text-sm text-zinc-500">
        Your email, phone number, links and name are removed before your CV is sent to Gemini.
      </p>

      {error && <p role="alert" className="text-red-600">{error}</p>}

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={isPending || isTooShort || isOutOfMatches}
          className="rounded bg-black px-4 py-2 text-white disabled:opacity-50"
        >
          {isPending ? "Comparing…" : "Compare"}
        </button>
        <span className="text-sm text-zinc-500">
          {matchesLeft} of {MAX_MATCHES_PER_DAY} matches left today
        </span>
      </div>

      {/* aria-live="polite": screen readers announce this text when it appears. */}
      {isPending && (
        <p aria-live="polite" className="text-zinc-500">
          Comparing your CV with the job. This usually takes 10 to 30 seconds, and up to a minute
          when Gemini is busy.
        </p>
      )}
    </form>
  );
}
