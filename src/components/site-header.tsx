// The header at the top of every page: the logo, the links (header-nav.tsx:
// a row on wider screens, a ☰ menu on phones) and the theme switch.
// A Server Component: it checks the session on the server, so the right links
// arrive in the HTML.
import { Suspense } from "react";
import { getUser } from "@/lib/session";
import { Logo } from "./logo";
import { HeaderNav } from "./header-nav";
import { ThemeToggle } from "./theme-toggle";

export function SiteHeader() {
  return (
    // sticky top-0 = stays at the top while you scroll. bg-bg/80 = the page
    // color at 80% opacity, and backdrop-blur blurs what scrolls under it.
    // z-40 keeps it above the page content.
    <header className="sticky top-0 z-40 border-b border-line bg-bg/80 backdrop-blur-md">
      {/* max-w-6xl + px-4/sm:px-6: the same width and side margins as the
          pages, so the logo lines up with the content below it. */}
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* The logo never changes, so it's in the instant "static shell". */}
        <Logo />
        <div className="flex items-center gap-1">
          {/* The links depend on the session cookie, which is only known at
              request time, so with cacheComponents they must be inside
              <Suspense>. The fallback keeps the same height, so the header
              doesn't jump when the links arrive. */}
          <Suspense fallback={<div className="h-10" />}>
            <HeaderLinks />
          </Suspense>
          {/* Outside the Suspense: the switch works before the links load,
              and stays visible on phones next to the ☰ menu. */}
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}

async function HeaderLinks() {
  // getUser (not requireUser): visitors are welcome here, so no redirect.
  const user = await getUser();
  return <HeaderNav signedIn={user !== null} />;
}
