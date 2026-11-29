// The /match page: pick one of your CVs, paste a job description, compare.
// A Server Component: it loads your CVs on the server and hands them to the
// interactive form (a Client Component).
import { Suspense } from "react";
import Link from "next/link";
import { requireUser } from "@/lib/session";
import { listCvs } from "@/lib/cv/queries";
import { countMatchesToday } from "@/lib/match/queries";
import { MAX_MATCHES_PER_DAY } from "@/lib/match/limits";
import { MatchForm } from "./match-form";

// The static shell: prerendered, shows instantly.
export default function MatchPage() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-24">
      <Link href="/dashboard" className="underline">
        ← Dashboard
      </Link>
      <h1 className="mt-6 text-3xl font-bold">Match a CV with a job</h1>
      <Suspense fallback={<p className="mt-4">Loading…</p>}>
        <MatchFormLoader />
      </Suspense>
    </main>
  );
}

async function MatchFormLoader() {
  const user = await requireUser();
  // Promise.all runs both queries at the same time instead of one after the
  // other, and waits for both. Destructuring picks out the two results.
  const [cvs, usedToday] = await Promise.all([listCvs(user.id), countMatchesToday(user.id)]);

  if (cvs.length === 0) {
    return (
      <p className="mt-6">
        You have no CVs yet.{" "}
        <Link href="/dashboard" className="underline">
          Upload one on your dashboard
        </Link>{" "}
        first.
      </p>
    );
  }

  return (
    <MatchForm
      // Only what the form needs crosses to the browser: id and file name.
      // .map(({ id, fileName }) => ...) destructures each CV in the arrow's
      // parameter and builds a smaller object.
      cvs={cvs.map(({ id, fileName }) => ({ id, fileName }))}
      // Math.max(0, ...) never shows a negative number.
      matchesLeft={Math.max(0, MAX_MATCHES_PER_DAY - usedToday)}
    />
  );
}
