// The footer at the bottom of every page: a short line about JobFit and the
// links people look for there (privacy above all).
import Link from "next/link";

const footerLink = "inline-flex min-h-10 items-center hover:text-ink";

export function SiteFooter() {
  return (
    // mt-auto: the body is a flex column, so the footer sits at the bottom
    // of the screen even on short pages.
    <footer className="mt-auto border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 py-4 text-sm text-muted sm:px-6">
        <p>JobFit · compare your CV with any job</p>
        <nav className="flex gap-5" aria-label="Footer">
          <Link href="/sample" className={footerLink}>
            Try a demo
          </Link>
          <Link href="/privacy" className={footerLink}>
            Privacy
          </Link>
        </nav>
      </div>
    </footer>
  );
}
