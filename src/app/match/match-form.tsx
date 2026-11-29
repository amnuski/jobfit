// The match form: choose a CV, paste a job description, click Compare.
// A Client Component, because it reacts to typing (the character counter)
// and shows a live waiting card while Gemini works.
"use client";

import { useEffect, useState, type SubmitEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
// limits.ts has no server code, so the browser may import it.
import {
  MAX_JOB_DESCRIPTION_LENGTH,
  MAX_MATCHES_PER_DAY,
  MIN_JOB_DESCRIPTION_LENGTH,
} from "@/lib/match/limits";
import { ClockIcon, EyeOffIcon, SparkIcon } from "@/components/icons";
import { button, card, field, tint } from "@/components/ui";

type Props = {
  cvs: { id: string; fileName: string }[];
  matchesLeft: number;
  initialCvId?: string; // preselected CV, e.g. from a CV's "Match" button
};

export function MatchForm({ cvs, matchesLeft, initialCvId }: Props) {
  const router = useRouter();
  // "Controlled" inputs: React state holds the current value, and the input
  // shows it. That lets us show a live character count and check the length.
  const [cvId, setCvId] = useState(initialCvId ?? cvs[0].id);
  const [jobDescription, setJobDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);
  const [seconds, setSeconds] = useState(0); // time spent waiting for Gemini

  const length = jobDescription.trim().length;
  const isTooShort = length < MIN_JOB_DESCRIPTION_LENGTH;
  const isOutOfMatches = matchesLeft === 0;

  // While waiting, count the seconds, so you can see it's still working.
  useEffect(() => {
    if (!isPending) return;
    const started = Date.now();
    const timer = setInterval(() => {
      setSeconds(Math.floor((Date.now() - started) / 1000));
    }, 1000);
    // Cleanup: stop the timer when the wait ends (or the page closes).
    return () => clearInterval(timer);
  }, [isPending]); // re-run whenever isPending changes

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSeconds(0);
    setIsPending(true);

    // The body is JSON (just text, no file), so we turn the object into a
    // JSON string and say so in the Content-Type header.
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

  // While Gemini works, the form is replaced by a waiting card.
  if (isPending) {
    return <WaitingCard seconds={seconds} />;
  }

  return (
    <form onSubmit={handleSubmit} className={`rise mt-8 ${card} p-6 sm:p-8`} style={{ animationDelay: "80ms" }}>
      <label className="flex flex-col gap-2">
        <span className="font-semibold">
          <StepNumber n={1} /> Choose a CV
        </span>
        {/* onChange runs on every change; event.target.value is the new
            value, which we store in state. */}
        <select value={cvId} onChange={(event) => setCvId(event.target.value)} className={field}>
          {cvs.map((cv) => (
            <option key={cv.id} value={cv.id}>
              {cv.fileName}
            </option>
          ))}
        </select>
      </label>

      <label className="mt-6 flex flex-col gap-2">
        <span className="font-semibold">
          <StepNumber n={2} /> Paste the job ad
        </span>
        <textarea
          value={jobDescription}
          onChange={(event) => setJobDescription(event.target.value)}
          // maxLength stops typing or pasting past the limit.
          maxLength={MAX_JOB_DESCRIPTION_LENGTH}
          rows={12}
          placeholder="Paste the whole job ad here: the role, the requirements and the nice-to-haves."
          className={`${field} resize-y leading-relaxed`}
        />
        <span className="flex justify-between text-xs text-muted">
          <span>{isTooShort && length > 0 ? `At least ${MIN_JOB_DESCRIPTION_LENGTH} characters` : ""}</span>
          {/* toLocaleString() adds thousands separators: 15000 → 15,000 */}
          <span>
            {length.toLocaleString()} / {MAX_JOB_DESCRIPTION_LENGTH.toLocaleString()}
          </span>
        </span>
      </label>

      <p className="mt-4 flex items-start gap-3 rounded-2xl bg-sunken/70 p-3 text-sm text-muted">
        <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl ${tint.rose}`}>
          <EyeOffIcon className="h-4 w-4" />
        </span>
        <span>
          Your email, phone number, links and name are removed before your CV is sent to Google&apos;s
          Gemini (free tier), which may use it to improve Google&apos;s products.{" "}
          <Link href="/privacy" className="font-semibold text-accent hover:underline">
            Privacy
          </Link>
        </span>
      </p>

      {error && (
        <p role="alert" className="mt-4 rounded-xl bg-bad-soft px-3 py-2 text-sm text-bad">
          {error}
        </p>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${isOutOfMatches ? tint.rose : tint.amber}`}>
          {matchesLeft} of {MAX_MATCHES_PER_DAY} matches left today
        </span>
        <button
          type="submit"
          disabled={isTooShort || isOutOfMatches}
          className={`${button.primary} px-6 py-3 text-base`}
        >
          <SparkIcon className="h-4 w-4" />
          Compare
        </button>
      </div>
    </form>
  );
}

// A small gradient circle with a step number.
function StepNumber({ n }: { n: number }) {
  return (
    <span className="mr-2 inline-grid h-6 w-6 place-items-center rounded-full bg-brand text-xs font-bold text-on-brand">
      {n}
    </span>
  );
}

// What happens behind the scenes, listed honestly (not a fake progress bar).
const STEPS = [
  "Hiding your contact details",
  "Asking Gemini to list the job's skills",
  "Checking every claim against your CV",
  "Calculating your score",
];

function WaitingCard({ seconds }: { seconds: number }) {
  return (
    // aria-live="polite": screen readers announce this card when it appears.
    <div aria-live="polite" className={`rise mt-8 ${card} p-8 text-center`}>
      <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-brand text-on-brand shadow-[0_10px_30px_-12px_rgb(14_116_144/0.75)]">
        <SparkIcon className="h-7 w-7" />
      </span>
      <h2 className="mt-5 font-display text-2xl font-extrabold tracking-tight">Comparing your CV with the job…</h2>
      <p className="mt-2 flex items-center justify-center gap-1.5 text-muted">
        <ClockIcon className="h-4 w-4" />
        {seconds} s · usually 10 to 30 seconds, up to a minute when Gemini is busy
      </p>

      {/* The sliding bar: a short gradient stripe moving along a track.
          overflow-hidden clips the stripe at the track's ends. */}
      <div className="mx-auto mt-6 h-2 max-w-sm overflow-hidden rounded-full bg-sunken">
        <div className="progress-slide h-full w-2/5 rounded-full bg-brand" />
      </div>

      {/* Plain dots, not checkmarks: the steps are still running, and a ✓
          would wrongly suggest they're done. */}
      <p className="mx-auto mt-8 max-w-sm text-left text-xs font-semibold tracking-wide text-muted uppercase">
        What&apos;s happening
      </p>
      <ul className="mx-auto mt-2 max-w-sm space-y-2 text-left text-sm">
        {STEPS.map((step) => (
          <li key={step} className="flex items-center gap-3 text-muted">
            <span className="h-2 w-2 shrink-0 rounded-full bg-brand" aria-hidden="true" />
            {step}
          </li>
        ))}
      </ul>
    </div>
  );
}
