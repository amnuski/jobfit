// The header at the top of every page: the logo, plus links that depend on
// whether you're signed in (like the UI mockup):
//   visitors: Sample CVs · Sign in
//   you:      My CVs · Match · Sign out
// A Server Component: it checks the session on the server, so the right links
// arrive in the HTML.
import { Suspense } from "react";
import Link from "next/link";
import { getUser } from "@/lib/session";
import { Logo } from "./logo";
import { SignOutButton } from "./sign-out-button";

export function SiteHeader() {
  return (
    <header className="border-b border-zinc-500/20">
      <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-4 px-6 py-4">
        {/* The logo never changes, so it's in the instant "static shell". */}
        <Logo />
        {/* The links depend on the session cookie, which is only known at
            request time, so with cacheComponents they must be inside
            <Suspense>. The fallback is an empty space of the same height, so
            the page doesn't jump when the links arrive. */}
        <Suspense fallback={<div className="h-6" />}>
          <HeaderLinks />
        </Suspense>
      </div>
    </header>
  );
}

async function HeaderLinks() {
  // getUser (not requireUser): visitors are welcome here, so no redirect.
  const user = await getUser();

  return (
    <nav className="flex items-center gap-5">
      {user ? (
        // A fragment groups the three items without an extra element.
        <>
          <Link href="/dashboard" className="hover:underline">
            My CVs
          </Link>
          <Link href="/match" className="hover:underline">
            Match
          </Link>
          <SignOutButton />
        </>
      ) : (
        <>
          <Link href="/sample" className="hover:underline">
            Sample CVs
          </Link>
          <Link href="/sign-in" className="hover:underline">
            Sign in
          </Link>
        </>
      )}
    </nav>
  );
}
