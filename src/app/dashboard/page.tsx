// The /dashboard page: private, only for logged-in users.
// This file LOADS the data (session + database); dashboard-view.tsx decides
// how it LOOKS. No "use client", so these are Server Components: they run on
// the server, can call the database, and only their HTML reaches the browser.
import { Suspense } from "react";
import { requireUser } from "@/lib/session";
import { listCvs } from "@/lib/cv/queries";
import { countMatchesToday, listRecentMatches } from "@/lib/match/queries";
import { MAX_MATCHES_PER_DAY } from "@/lib/match/limits";
import { Skeleton } from "@/components/page-heading";
import { DashboardView } from "./dashboard-view"; // "./" = same folder

// Not async and doesn't read the session, so Next can prerender this part
// into the "static shell" that loads instantly.
export default function DashboardPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
      {/* With cacheComponents: true (next.config.ts), anything that reads
          cookies or the database must be inside <Suspense>, or the build
          fails. The skeleton shows the page's shape until the data streams
          in, so nothing jumps around. */}
      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardContent />
      </Suspense>
    </main>
  );
}

// An async Server Component (not exported: only used in this file).
// It can `await` data before returning its JSX.
async function DashboardContent() {
  // Redirects logged-out visitors to /sign-in before anything private is
  // produced, so their browser never receives the name, email or CVs.
  const user = await requireUser();
  // Only this user's data: every query filters by user.id. Promise.all runs
  // the three queries at the same time instead of one after another.
  const [cvs, matches, usedToday] = await Promise.all([
    listCvs(user.id),
    listRecentMatches(user.id),
    countMatchesToday(user.id),
  ]);

  return (
    <DashboardView
      // "Sam Example" → "Sam". split(" ")[0] = the first word.
      firstName={user.name.split(" ")[0] || "there"}
      cvs={cvs}
      matches={matches}
      // Math.max(0, ...) never shows a negative number.
      matchesLeft={Math.max(0, MAX_MATCHES_PER_DAY - usedToday)}
    />
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-8">
      <Skeleton className="h-28 max-w-xl" />
      <div className="grid gap-4 sm:grid-cols-3">
        <Skeleton className="h-24" />
        <Skeleton className="h-24" />
        <Skeleton className="h-24" />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Skeleton className="h-80" />
        <Skeleton className="h-80" />
      </div>
    </div>
  );
}
