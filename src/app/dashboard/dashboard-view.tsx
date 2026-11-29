// What the dashboard LOOKS like, given its data. page.tsx loads the data
// (session + database) and passes it in here. Keeping the look apart from the
// loading ("view" vs "container") means the view can also be shown with
// made-up data, e.g. for screenshots or a demo.
// A Server Component; the upload zone and delete buttons inside are Client
// Components.
import Link from "next/link";
import type { ReactNode } from "react";
import type { CvSummary } from "@/lib/cv/queries";
import type { RecentMatch } from "@/lib/match/queries";
import { MAX_MATCHES_PER_DAY } from "@/lib/match/limits";
import { PageHeading } from "@/components/page-heading";
import { scoreBand, scorePill } from "@/components/score-ring";
import { ArrowRightIcon, FileIcon, SparkIcon, TargetIcon } from "@/components/icons";
import { button, card, tint } from "@/components/ui";
import { UploadCvForm } from "./upload-cv-form";
import { DeleteCvButton } from "./delete-cv-button";

// One shared date formatter, e.g. "29 Nov 2026". Creating it once is cheaper
// than creating a new one for every row.
const dateFormat = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" });

type Props = {
  firstName: string;
  cvs: CvSummary[];
  matches: RecentMatch[];
  matchesLeft: number;
};

export function DashboardView({ firstName, cvs, matches, matchesLeft }: Props) {
  // The best score among the recent matches, or null if there are none.
  // Math.max(...list) spreads the list into separate arguments.
  const bestScore = matches.length > 0 ? Math.max(...matches.map((m) => m.score)) : null;

  return (
    <>
      <PageHeading
        eyebrow="Dashboard"
        title={
          <>
            Hi, <span className="text-brand">{firstName}</span>
          </>
        }
        description="Upload a CV, compare it with a job ad, and see where you fit."
        actions={
          <Link href="/match" className={`${button.primary} px-5 py-3`}>
            <SparkIcon className="h-4 w-4" />
            New match
          </Link>
        }
      />

      {/* Three quick numbers. sm:grid-cols-3 = side by side from small
          screens up, stacked on phones. */}
      <dl className="rise mt-8 grid gap-4 sm:grid-cols-3" style={{ animationDelay: "80ms" }}>
        <Stat label="CVs uploaded" value={cvs.length} color="sky" icon={<FileIcon className="h-5 w-5" />} />
        <Stat
          label="Matches left today"
          value={`${matchesLeft} / ${MAX_MATCHES_PER_DAY}`}
          color="amber"
          icon={<SparkIcon className="h-5 w-5" />}
        />
        <Stat
          label="Best recent score"
          value={bestScore ?? "–"}
          color="emerald"
          icon={<TargetIcon className="h-5 w-5" />}
        />
      </dl>

      {/* Two columns on large screens: CVs on the left, matches on the right.
          On phones they stack, CVs first. */}
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className={`rise ${card} p-6`} style={{ animationDelay: "160ms" }} aria-labelledby="cvs-heading">
          <h2 id="cvs-heading" className="font-display text-xl font-bold">
            Your CVs
          </h2>
          <div className="mt-4">
            <UploadCvForm />
          </div>
          <CvList cvs={cvs} />
        </section>

        <section className={`rise ${card} p-6`} style={{ animationDelay: "240ms" }} aria-labelledby="matches-heading">
          <h2 id="matches-heading" className="font-display text-xl font-bold">
            Recent matches
          </h2>
          <MatchList matches={matches} hasCvs={cvs.length > 0} />
        </section>
      </div>
    </>
  );
}

// One number with a colored icon. `keyof typeof tint` = one of tint's names
// ("emerald" | "sky" | ...), so a typo is a red error.
function Stat({
  label,
  value,
  color,
  icon,
}: {
  label: string;
  value: string | number;
  color: keyof typeof tint;
  icon: ReactNode;
}) {
  return (
    <div className={`${card} flex items-center gap-4 p-5`}>
      <span className={`grid h-11 w-11 place-items-center rounded-2xl ${tint[color]}`}>{icon}</span>
      <div>
        {/* <dt>/<dd> = a "description list": a label and its value. */}
        <dt className="text-sm text-muted">{label}</dt>
        <dd className="font-display text-2xl font-extrabold">{value}</dd>
      </div>
    </div>
  );
}

function CvList({ cvs }: { cvs: CvSummary[] }) {
  if (cvs.length === 0) {
    return <p className="mt-2 text-sm text-muted">No CVs yet. Upload your first one above.</p>;
  }

  return (
    <ul className="mt-2 flex flex-col gap-2">
      {cvs.map((cv) => (
        // The database id is a perfect React key: unique and never changes.
        <li key={cv.id} className="flex items-center gap-3 rounded-2xl border border-line bg-surface/60 p-3">
          <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${tint.sky}`}>
            <FileIcon className="h-5 w-5" />
          </span>
          {/* min-w-0 + truncate: a long file name ends with "…" instead of
              pushing the buttons off the card. */}
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium">{cv.fileName}</p>
            <p className="text-xs text-muted">
              {/* Ternary for "1 page" vs "2 pages" */}
              {cv.pageCount} {cv.pageCount === 1 ? "page" : "pages"} · {dateFormat.format(cv.createdAt)}
            </p>
          </div>
          {/* Start a match with this CV already selected. */}
          <Link
            href={`/match?cv=${cv.id}`}
            className="rounded-xl px-3 py-2 text-sm font-semibold text-accent transition hover:bg-accent-soft"
          >
            Match
          </Link>
          <DeleteCvButton cvId={cv.id} fileName={cv.fileName} />
        </li>
      ))}
    </ul>
  );
}

function MatchList({ matches, hasCvs }: { matches: RecentMatch[]; hasCvs: boolean }) {
  // An "empty state": explains what to do next instead of a blank space.
  if (matches.length === 0) {
    return (
      <div className="mt-4 flex flex-col items-center rounded-2xl border border-dashed border-line px-6 py-10 text-center">
        <span className={`grid h-12 w-12 place-items-center rounded-2xl ${tint.emerald}`}>
          <TargetIcon className="h-6 w-6" />
        </span>
        <p className="mt-4 font-semibold">No matches yet</p>
        <p className="mt-1 text-sm text-muted">
          {hasCvs
            ? "Compare one of your CVs with a job ad to see your score."
            : "Upload a CV first, then compare it with a job ad."}
        </p>
        {hasCvs && (
          <Link href="/match" className={`${button.primary} mt-5`}>
            Start your first match
          </Link>
        )}
      </div>
    );
  }

  return (
    <ul className="mt-4 flex flex-col gap-2">
      {matches.map((m) => (
        <li key={m.id}>
          {/* The whole row is a link to the result page. `group` lets the
              arrow react when the row (its group) is hovered. */}
          <Link
            href={`/match/${m.id}`}
            className="group flex items-center gap-4 rounded-2xl border border-line bg-surface/60 p-3 transition hover:-translate-y-px hover:border-accent/40"
          >
            <span
              className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl font-display text-lg font-extrabold ${scorePill[scoreBand(m.score)]}`}
              aria-label={`Score ${m.score}`}
            >
              {m.score}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">
                {m.jobTitle}
                {m.company && <span className="text-muted"> · {m.company}</span>}
              </p>
              <p className="truncate text-xs text-muted">
                {m.cvFileName} · {dateFormat.format(m.createdAt)}
              </p>
            </div>
            <ArrowRightIcon className="h-4 w-4 text-muted transition group-hover:translate-x-0.5 group-hover:text-accent" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
