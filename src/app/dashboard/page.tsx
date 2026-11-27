// The /dashboard page: private, only for the logged-in owner.
// No "use client", so these are Server Components: they run on the server,
// can call the database, and only their HTML reaches the browser.
import { Suspense } from "react";
import { requireUser } from "@/lib/session";
import { SignOutButton } from "./sign-out-button"; // "./" = same folder

// Not async and doesn't read the session, so Next can prerender this part
// into the "static shell" that loads instantly.
export default function DashboardPage() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-24">
      <h1 className="text-3xl font-bold">Dashboard</h1>
      {/* With cacheComponents: true (next.config.ts), anything that reads
          cookies must be inside <Suspense>, or the build fails. The fallback
          shows until the session part streams in. */}
      <Suspense fallback={<p className="mt-4">Loading…</p>}>
        <Welcome />
      </Suspense>
    </main>
  );
}

// An async Server Component (not exported: only used in this file).
// It can `await` data before returning its JSX.
async function Welcome() {
  // Redirects logged-out visitors to /sign-in before anything private is
  // produced, so their browser never receives the name or email.
  const user = await requireUser();

  return (
    // <>...</> is a fragment: groups two elements without adding a <div>.
    <>
      <p className="mt-4">
        Signed in as <strong>{user.name}</strong> ({user.email})
      </p>
      {/* A Server Component can render a Client Component (not the reverse).
          It's inside Welcome, so it only appears after the session check. */}
      <SignOutButton />
    </>
  );
}
