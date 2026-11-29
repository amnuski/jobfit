// The /sample page: the public demo. Visitors pick a made-up candidate and a
// job, and see a REAL JobFit result for it (saved in advance in
// sample-matches.ts), without signing in or uploading anything. Strangers'
// CVs never reach Gemini, and the demo costs no Gemini quota.
// A Server Component that reads only files in the project, so Next
// prerenders it at build time: it loads instantly.
import Link from "next/link";
// `type SampleCv` inside the braces = a type-only import.
import { sampleCvs, type SampleCv } from "@/data/sample-cvs";
import { sampleJobs } from "@/data/sample-jobs";
import { findSampleMatch, SAMPLE_MATCHES_DATE } from "@/data/sample-matches";
import { PageHeading } from "@/components/page-heading";
import { scoreBand, scorePill } from "@/components/score-ring";
import { ArrowRightIcon, BriefcaseIcon, SparkIcon } from "@/components/icons";
import { button, card, chip, tint } from "@/components/ui";
import { SampleAvatar } from "./sample-avatar";

// Skill chips cycle through the colors. `as const` keeps the exact names, so
// TypeScript knows each one is a valid key of `tint`.
const CHIP_COLORS = ["emerald", "sky", "amber", "rose"] as const;

const dateFormat = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" });

export default function SamplePage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <PageHeading
        eyebrow="Try JobFit"
        title={
          <>
            See JobFit <span className="text-brand">in action</span>
          </>
        }
        description="Pick a sample candidate and a job to see a real JobFit result. The people and jobs are made up, so no real CV is shared."
      />

      <p className="rise mt-6 inline-flex items-start gap-2 rounded-2xl bg-accent-soft px-4 py-3 text-sm text-ink">
        <SparkIcon className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
        These are real results from JobFit&apos;s AI, saved on {dateFormat.format(new Date(SAMPLE_MATCHES_DATE))}, so
        they open instantly.
      </p>

      {/* One column on phones, two on tablets, three on wide screens. */}
      <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {sampleCvs.map((cv, index) => (
          <CandidateCard key={cv.id} cv={cv} index={index} />
        ))}
      </div>

      <div className="mt-12 flex flex-col items-center text-center">
        <p className="font-display text-2xl font-extrabold tracking-tight">Ready to try your own CV?</p>
        <p className="mt-1 text-muted">Sign in to compare your CV with any job ad.</p>
        <Link href="/sign-in" className={`${button.primary} mt-5 px-6 py-3`}>
          Sign in
        </Link>
      </div>
    </main>
  );
}

// One candidate: who they are, their skills, and the four jobs to try.
function CandidateCard({ cv, index }: { cv: SampleCv; index: number }) {
  return (
    <article
      className={`rise ${card} flex flex-col p-5 sm:p-6`}
      style={{ animationDelay: `${index * 90}ms` }}
    >
      <div className="flex items-center gap-4">
        <SampleAvatar cvId={cv.id} name={cv.name} />
        <div>
          <h2 className="font-display text-xl font-bold">{cv.name}</h2>
          <p className="text-sm text-muted">{cv.headline}</p>
        </div>
      </div>

      <ul className="mt-4 flex flex-wrap gap-2" aria-label="Skills">
        {/* React needs a unique `key` on each item in a list. */}
        {cv.skills.map((skill, i) => (
          <li key={skill} className={`${chip} ${tint[CHIP_COLORS[i % CHIP_COLORS.length]]}`}>
            {skill}
          </li>
        ))}
      </ul>

      {/* The main action: pick a job. Each row links to the saved result. */}
      <h3 className="mt-6 text-xs font-semibold tracking-wide text-muted uppercase">Match against a job</h3>
      <ul className="mt-2 flex flex-col gap-2">
        {sampleJobs.map((job) => {
          const match = findSampleMatch(cv.id, job.id);
          if (!match) return null; // shouldn't happen: a test checks every pair exists
          return (
            <li key={job.id}>
              <Link
                href={`/sample/${cv.id}/${job.id}`}
                className="group flex min-h-12 items-center gap-3 rounded-2xl border border-line bg-surface/60 px-3 py-2 transition hover:-translate-y-px hover:border-accent/40"
              >
                <span
                  className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl font-display text-sm font-extrabold ${scorePill[scoreBand(match.score)]}`}
                  aria-label={`Score ${match.score}`}
                >
                  {match.score}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold">{job.title}</span>
                  <span className="block truncate text-xs text-muted">{job.company}</span>
                </span>
                <ArrowRightIcon className="h-4 w-4 shrink-0 text-muted transition group-hover:translate-x-0.5 group-hover:text-accent" />
              </Link>
            </li>
          );
        })}
      </ul>

      {/* The full CV, folded away so the card stays short. <details> is a
          built-in HTML open/close box: no JavaScript needed. mt-auto pushes
          it to the bottom, so the three cards line up. */}
      <details className="group mt-auto pt-5">
        <summary className="flex min-h-10 cursor-pointer list-none items-center gap-1.5 text-sm font-semibold text-accent">
          <span className="inline-block transition group-open:rotate-90">›</span>
          View {cv.name.split(" ")[0]}&apos;s CV
        </summary>
        <div className="mt-3 space-y-4 border-l-2 border-line pl-4">
          {cv.experience.map((job) => (
            <section key={`${job.role}-${job.years}`}>
              <h4 className="flex items-center gap-2 text-sm font-semibold">
                <BriefcaseIcon className="h-4 w-4 text-muted" />
                {job.role}
              </h4>
              <p className="text-xs text-muted">
                {job.company} · {job.years}
              </p>
              <ul className="mt-1.5 space-y-1 text-sm">
                {job.highlights.map((highlight) => (
                  <li key={highlight} className="flex gap-2">
                    <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-muted" aria-hidden="true" />
                    {highlight}
                  </li>
                ))}
              </ul>
            </section>
          ))}
          <p className="text-sm text-muted">{cv.education}</p>
        </div>
      </details>
    </article>
  );
}
