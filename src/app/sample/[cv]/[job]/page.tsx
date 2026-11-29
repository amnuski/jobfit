// A demo result: /sample/<candidate>/<job>, e.g. /sample/sam/frontend-developer.
// Shows the real JobFit result saved for that pair, with the same result view
// signed-in users get, plus quick switches to other jobs and candidates.
// Shareable: put a link in your CV and a recruiter sees a result in one click.
import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { findSampleCv, sampleCvs } from "@/data/sample-cvs";
import { findSampleJob, sampleJobs } from "@/data/sample-jobs";
import { findSampleMatch, SAMPLE_MATCHES_DATE } from "@/data/sample-matches";
import { MatchResultView } from "@/components/match-result";
import { Skeleton } from "@/components/page-heading";
import { scoreBand, scorePill } from "@/components/score-ring";
import { ArrowLeftIcon, SparkIcon } from "@/components/icons";
import { button, card } from "@/components/ui";
import { SampleAvatar } from "../../sample-avatar";

// Tells Next every page that exists here, so it builds all 12 at build time
// (3 candidates × 4 jobs). flatMap = map, then flatten the nested lists into
// one list of { cv, job } pairs.
export function generateStaticParams() {
  return sampleCvs.flatMap((cv) => sampleJobs.map((job) => ({ cv: cv.id, job: job.id })));
}

// Looks up everything one page needs; null when the address doesn't exist.
function load(cvId: string, jobId: string) {
  const cv = findSampleCv(cvId);
  const job = findSampleJob(jobId);
  const match = findSampleMatch(cvId, jobId);
  return cv && job && match ? { cv, job, match } : null;
}

// The browser-tab title and description, also shown when the link is shared.
export async function generateMetadata({ params }: PageProps<"/sample/[cv]/[job]">): Promise<Metadata> {
  const { cv, job } = await params;
  const found = load(cv, job);
  if (!found) return {};
  return {
    title: `${found.cv.name} × ${found.job.title} · JobFit demo`,
    description: `A real JobFit result: ${found.cv.name} scores ${found.match.score}/100 for ${found.job.title} at ${found.job.company}.`,
  };
}

// The page itself only draws what's the SAME for every demo address (the
// back link). Everything that depends on the address is in SampleResult,
// inside <Suspense>. Why: with partialPrefetching (next.config.ts), a link
// prefetches one shared "app shell" per route, so the page can appear the
// moment you click. Reading `params` at the top would tie that shared shell
// to one address, which Next flags in development ("URL data outside of
// Suspense"). The 12 pages are still built in advance, so the content is
// ready immediately; the skeleton only covers the moment after a click.
export default function SampleResultPage({ params }: PageProps<"/sample/[cv]/[job]">) {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
      <Link
        href="/sample"
        className="mb-6 inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-muted hover:text-ink"
      >
        <ArrowLeftIcon className="h-4 w-4" />
        All sample candidates
      </Link>
      <Suspense fallback={<SampleResultSkeleton />}>
        {/* The params Promise is passed down unopened; the child awaits it. */}
        <SampleResult params={params} />
      </Suspense>
    </main>
  );
}

async function SampleResult({ params }: Pick<PageProps<"/sample/[cv]/[job]">, "params">) {
  const { cv: cvId, job: jobId } = await params;
  const found = load(cvId, jobId);
  if (!found) {
    notFound(); // an address that isn't one of the 12 pairs
  }
  const { cv, job, match } = found;

  return (
    <>
      {/* Who this is, and quick switches to the other pairs. */}
      <section className={`rise ${card} mb-6 p-5`}>
        <div className="flex flex-wrap items-center gap-4">
          <SampleAvatar cvId={cv.id} name={cv.name} size="sm" />
          <p className="min-w-0 flex-1 text-sm">
            <span className="font-semibold">Demo result</span> for <strong>{cv.name}</strong>, a made-up{" "}
            {cv.headline.toLowerCase()}. Real JobFit output, saved in advance.
          </p>
        </div>

        <Switcher label={`Other jobs for ${cv.name.split(" ")[0]}`}>
          {sampleJobs.map((other) => (
            <SwitchLink
              key={other.id}
              href={`/sample/${cv.id}/${other.id}`}
              label={other.title}
              score={findSampleMatch(cv.id, other.id)?.score}
              current={other.id === job.id}
            />
          ))}
        </Switcher>
        <Switcher label="Other candidates for this job">
          {sampleCvs.map((other) => (
            <SwitchLink
              key={other.id}
              href={`/sample/${other.id}/${job.id}`}
              label={other.name}
              score={findSampleMatch(other.id, job.id)?.score}
              current={other.id === cv.id}
            />
          ))}
        </Switcher>
      </section>

      <MatchResultView
        match={{
          jobTitle: job.title,
          company: job.company,
          jobDescription: job.description,
          score: match.score,
          result: match.result,
          model: match.model,
          createdAt: new Date(SAMPLE_MATCHES_DATE),
          cvFileName: `${cv.name}'s sample CV`,
        }}
        actions={
          <>
            <Link href="/sign-in" className={button.primary}>
              <SparkIcon className="h-4 w-4" />
              Try it with your own CV
            </Link>
            <Link href="/sample" className={button.secondary}>
              More sample matches
            </Link>
          </>
        }
      />
    </>
  );
}

// Grey pulsing placeholders in the page's shape, shown for the moment after a
// click until the result streams in.
function SampleResultSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-40" />
      <Skeleton className="h-56" />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Skeleton className="h-80" />
        <Skeleton className="h-80" />
      </div>
    </div>
  );
}

// A labelled row of switch chips. flex-wrap: on narrow screens the chips
// continue on the next line.
function Switcher({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="mt-4">
      <p className="text-xs font-semibold tracking-wide text-muted uppercase">{label}</p>
      <div className="mt-2 flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

// One chip: the name, its score, and a highlight when it's the page you're on.
function SwitchLink({
  href,
  label,
  score,
  current,
}: {
  href: string;
  label: string;
  score: number | undefined;
  current: boolean;
}) {
  return (
    <Link
      href={href}
      // aria-current="page" tells screen readers this chip is the current page.
      aria-current={current ? "page" : undefined}
      className={`inline-flex min-h-10 items-center gap-2 rounded-xl border px-3 text-sm font-medium transition ${
        current ? "border-accent bg-accent-soft" : "border-line bg-surface/60 hover:border-accent/40"
      }`}
    >
      {label}
      {score !== undefined && (
        <span className={`rounded-md px-1.5 py-0.5 text-xs font-bold ${scorePill[scoreBand(score)]}`}>{score}</span>
      )}
    </Link>
  );
}
