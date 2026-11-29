// The home page ("/"). A Server Component (no "use client"): it ships no
// JavaScript of its own, just HTML, so it loads fast. It reads no data, so
// Next prerenders it at build time; only the header's links (which depend on
// who is visiting) are filled in per request.
// Link does client-side navigation: going to /sample doesn't reload the page.
import Link from "next/link";

// The features shown on the home page. Only features that EXIST are listed:
// "Improve your CV" and "Job tracker" get a card when they're built (week 3),
// so visitors are never promised something that isn't there.
// An array of objects; TypeScript infers its type from the values.
const FEATURES = [
  {
    icon: "🎯",
    title: "Match score",
    text: "A 0–100 score with the reasons behind it: required skills count double.",
  },
  {
    icon: "🧩",
    title: "Skills and gaps",
    text: "Every skill the job asks for, with the line in your CV that proves it, or a tip to close the gap.",
  },
  {
    icon: "🔒",
    title: "Privacy first",
    text: "Your email, phone, links and name are removed before anything is sent to the AI.",
  },
];

// Pages must be the file's `export default`.
export default function Home() {
  return (
    // Tailwind classes: mx-auto + max-w-3xl centre a column of limited width;
    // px/py = horizontal/vertical padding.
    <main className="mx-auto max-w-3xl px-6 py-12">
      <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
        See how well your CV fits a job, in seconds.
      </h1>
      <p className="mt-4 text-lg text-zinc-500">
        Paste a job description and get a match score, the skills you have, the skills you&apos;re
        missing, and practical ways to close the gaps.
      </p>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/sample" className="rounded bg-black px-5 py-2.5 text-white">
          See sample CVs
        </Link>
        {/* A "ghost" button: just a border, so the main button stands out. */}
        <Link href="/sign-in" className="rounded border px-5 py-2.5">
          Sign in
        </Link>
      </div>

      {/* sm:grid-cols-3 = three cards side by side from small screens up,
          stacked on phones. */}
      <div className="mt-14 grid gap-4 sm:grid-cols-3">
        {FEATURES.map((feature) => (
          <div key={feature.title} className="rounded-lg border p-5">
            {/* aria-hidden: the emoji is decoration, screen readers skip it. */}
            <div className="text-2xl" aria-hidden="true">
              {feature.icon}
            </div>
            <h2 className="mt-2 font-semibold">{feature.title}</h2>
            <p className="mt-1 text-sm text-zinc-500">{feature.text}</p>
          </div>
        ))}
      </div>

      <p className="mt-10 text-sm text-zinc-500">
        Uploaded CVs are stored as text only, never as files. The public demo uses made-up CVs.
      </p>
    </main>
  );
}
