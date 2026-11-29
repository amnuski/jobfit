// The header at the top of every page: the logo, plus links that depend on
// whether you're signed in (like the UI mockup), and the theme switch:
//   visitors: Sample CVs · [Sign in]
//   you:      My CVs · Match · Sign out
// A Server Component: it checks the session on the server, so the right links
// arrive in the HTML.
import { Suspense } from "react";
import Link from "next/link";
import { getUser } from "@/lib/session";
import { Logo } from "./logo";
import { SignOutButton } from "./sign-out-button";
import { ThemeToggle } from "./theme-toggle";
import { button } from "./ui";

// The look of a header link: quiet grey text that darkens on hover.
const navLink = "rounded-lg px-3 py-2 text-sm font-medium text-muted transition hover:bg-sunken hover:text-ink";

export function SiteHeader() {
  return (
    // sticky top-0 = stays at the top while you scroll. bg-bg/80 = the page
    // color at 80% opacity, and backdrop-blur blurs what scrolls under it.
    // z-40 keeps it above the page content.
    <header className="sticky top-0 z-40 border-b border-line bg-bg/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* The logo never changes, so it's in the instant "static shell". */}
        <Logo />
        <div className="flex items-center gap-1">
          {/* The links depend on the session cookie, which is only known at
              request time, so with cacheComponents they must be inside
              <Suspense>. The fallback keeps the same height, so the header
              doesn't jump when the links arrive. */}
          <Suspense fallback={<div className="h-9" />}>
            <HeaderLinks />
          </Suspense>
          {/* Outside the Suspense: the switch works before the links load. */}
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}

async function HeaderLinks() {
  // getUser (not requireUser): visitors are welcome here, so no redirect.
  const user = await getUser();

  return (
    <nav className="flex items-center gap-1" aria-label="Main">
      {user ? (
        // A fragment groups the three items without an extra element.
        <>
          <Link href="/dashboard" className={navLink}>
            My CVs
          </Link>
          <Link href="/match" className={navLink}>
            Match
          </Link>
          <SignOutButton className={navLink} />
        </>
      ) : (
        <>
          <Link href="/sample" className={navLink}>
            Sample CVs
          </Link>
          {/* The one action visitors may want, so it looks like a button.
              px-3 py-2 overrides the button's default size to fit the bar. */}
          <Link href="/sign-in" className={`${button.primary} ml-1 px-3 py-2`}>
            Sign in
          </Link>
        </>
      )}
    </nav>
  );
}
