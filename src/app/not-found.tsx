// The "page not found" (404) page. Next.js shows this file whenever a page
// calls notFound() (e.g. a match that isn't yours) or a URL doesn't exist,
// instead of its plain default page.
import Link from "next/link";
import { button } from "@/components/ui";

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-4 py-20 text-center">
      {/* A huge gradient "404" as the visual. */}
      <p className="rise font-display text-8xl font-extrabold tracking-tight text-brand sm:text-9xl">404</p>
      <h1 className="rise mt-4 font-display text-3xl font-extrabold tracking-tight" style={{ animationDelay: "80ms" }}>
        This page doesn&apos;t exist
      </h1>
      <p className="rise mt-2 max-w-md text-muted" style={{ animationDelay: "160ms" }}>
        The link may be old, or the page may belong to someone else&apos;s account.
      </p>
      <div className="rise mt-8 flex flex-wrap justify-center gap-3" style={{ animationDelay: "240ms" }}>
        <Link href="/" className={button.primary}>
          Go to the home page
        </Link>
        <Link href="/dashboard" className={button.secondary}>
          My CVs
        </Link>
      </div>
    </main>
  );
}
