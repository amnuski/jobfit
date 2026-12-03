// The "something went wrong" page. If any page under app/ throws an error
// while it renders (for example the database is unreachable), Next.js shows
// this instead of a blank screen. The header and footer from layout.tsx
// stay on screen, because error.tsx only replaces the page part.
//
// Error pages must be Client Components: React catches the error in the
// browser and swaps this in, so it needs "use client" at the very top.
"use client";

import { useEffect } from "react";
import Link from "next/link";
import { button } from "@/components/ui";

// Named ErrorPage, not Error: a function called Error would hide JavaScript's
// built-in Error class inside this file, and we use that class below.
export default function ErrorPage({
  error,
  retry,
}: {
  // `unknown` because JavaScript lets code throw anything (a string, a number),
  // not only Error objects, so TypeScript makes us check before we use it.
  error: unknown;
  // Next.js gives us this: it loads the page again from the server.
  retry: () => void;
}) {
  // Write the error to the browser console once, so it can be seen in DevTools.
  useEffect(() => {
    console.error(error);
  }, [error]);

  // In production, Next.js hides the real error message from the browser (it
  // could leak private details) and sends a short code called the "digest"
  // instead. The same code appears in the Vercel logs, so a visitor can quote
  // it and we can find the full error there.
  // `"digest" in error` is a TypeScript narrowing check: after it, TypeScript
  // knows the object has a digest property and lets us read it.
  const digest =
    error instanceof Error && "digest" in error && typeof error.digest === "string" ? error.digest : null;

  return (
    <main className="flex flex-1 flex-col items-center justify-center px-4 py-20 text-center">
      {/* Same style as the 404 page, so the two feel like one family. */}
      <p className="rise font-display text-7xl font-extrabold tracking-tight text-brand sm:text-8xl">Oops</p>
      <h1 className="rise mt-4 font-display text-3xl font-extrabold tracking-tight" style={{ animationDelay: "80ms" }}>
        Something went wrong
      </h1>
      <p className="rise mt-2 max-w-md text-muted" style={{ animationDelay: "160ms" }}>
        This is usually brief. Try again, and if it keeps happening, come back in a few minutes.
      </p>
      {digest && (
        <p className="rise mt-3 font-mono text-xs text-muted" style={{ animationDelay: "200ms" }}>
          Error code: {digest}
        </p>
      )}
      <div className="rise mt-8 flex flex-wrap justify-center gap-3" style={{ animationDelay: "240ms" }}>
        {/* type="button" so it never acts as a form submit button. */}
        <button type="button" onClick={() => retry()} className={button.primary}>
          Try again
        </button>
        <Link href="/" className={button.secondary}>
          Go to the home page
        </Link>
      </div>
    </main>
  );
}
