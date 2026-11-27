// The home page ("/"). A Server Component (no "use client"): it ships no
// JavaScript of its own, just HTML, so it loads fast.
// Link does client-side navigation: going to /sample doesn't reload the page.
import Link from "next/link";

// Pages must be the file's `export default`.
export default function Home() {
  return (
    // Tailwind classes: mx-auto + max-w-2xl centre a column of limited width;
    // px/py = horizontal/vertical padding.
    <main className="mx-auto max-w-2xl px-6 py-24">
      <h1 className="text-4xl font-bold">JobFit</h1>
      <p className="mt-4 text-lg">Compare your CV with any job description.</p>
      <Link href="/sample" className="mt-6 inline-block underline">
        See sample CVs
      </Link>
    </main>
  );
}
