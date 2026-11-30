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
import { MAX_CVS_PER_USER } from "@/lib/cv/limits";
import { PageHeading } from "@/components/page-heading";
import { scoreBand, scorePill } from "@/components/score-ring";
import { ArrowRightIcon, FileIcon, SparkIcon, TargetIcon } from "@/components/icons";
import { button, card, tint } from "@/components/ui";
import { UploadCvForm } from "./upload-cv-form";
import { DeleteCvButton } from "./delete-cv-button";
import { DeleteMatchButton } from "@/components/delete-match-button";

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

      {/* Three quick numbers, always side by side: compact tiles on phones
          (icon above the number), wider cards from 640 px up. */}
      <div className="rise mt-8 grid grid-cols-3 gap-2 sm:gap-4" style={{ animationDelay: "80ms" }}>
        <Stat
          label="CVs uploaded"
          value={`${cvs.length} / ${MAX_CVS_PER_USER}`}
          color="sky"
          icon={<FileIcon className="h-5 w-5" />}
        />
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
      </div>

      {/* Two columns on large screens: CVs on the left, matches on the right.
          On phones and tablets they stack, CVs first.
          grid-cols-1 matters: it makes the column "minmax(0, 1fr)", so it
          may shrink to the screen. Without it, a long file name (which is
          meant to end in "…") forced the column wider than a phone, and the
          right side of both cards was cut off. */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* p-4 sm:p-6: a little less padding on phones, so the rows inside
            get more room. */}
        <section className={`rise ${card} p-4 sm:p-6`} style={{ animationDelay: "160ms" }} aria-labelledby="cvs-heading">
          <h2 id="cvs-heading" className="font-display text-xl font-bold">
            Your CVs
          </h2>
          <div className="mt-4">
            {/* The server enforces the limit too; this just explains it early. */}
            <UploadCvForm isFull={cvs.length >= MAX_CVS_PER_USER} />
          </div>
          <CvList cvs={cvs} />
        </section>

        <section className={`rise ${card} p-4 sm:p-6`} style={{ animationDelay: "240ms" }} aria-labelledby="matches-heading">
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
    // Phones: a small stacked tile (flex-col). From 640 px (sm:): icon and
    // text side by side (sm:flex-row).
    <div className={`${card} flex flex-col gap-2 p-3 sm:flex-row sm:items-center sm:gap-4 sm:p-5`}>
      <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl sm:h-11 sm:w-11 sm:rounded-2xl ${tint[color]}`}>
        {icon}
      </span>
      {/* Screen readers read the label, then the value ("CVs uploaded, 2").
          flex-col-reverse only changes the LOOK on phones: the number shows
          above the label on the compact tiles. */}
      <div className="flex min-w-0 flex-col-reverse sm:flex-col">
        <p className="text-xs leading-tight text-muted sm:text-sm">{label}</p>
        <p className="font-display text-xl font-extrabold sm:text-2xl">{value}</p>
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
        // flex-wrap: when the row is too narrow (small phones), the buttons
        // drop to a second line instead of squeezing the file name.
        <li
          key={cv.id}
          className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl border border-line bg-surface/60 p-3"
        >
          <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${tint.sky}`}>
            <FileIcon className="h-5 w-5" />
          </span>
          {/* basis-40 = this part wants at least 10rem (160 px). If the row
              can't give it that next to the buttons, the buttons wrap.
              min-w-0 + truncate: a long file name ends with "…". */}
          <div className="min-w-0 flex-1 basis-40">
            <p className="truncate font-medium">{cv.fileName}</p>
            <p className="truncate text-xs text-muted">
              {/* Ternary for "1 page" vs "2 pages" */}
              {cv.pageCount} {cv.pageCount === 1 ? "page" : "pages"} · {dateFormat.format(cv.createdAt)}
            </p>
          </div>
          {/* ml-auto keeps the buttons on the right, also when they wrap
              to their own line. */}
          <div className="ml-auto flex items-center">
            {/* Start a match with this CV already selected. */}
            <Link
              href={`/match?cv=${cv.id}`}
              // min-h-10 = 40 px tall: comfortable to tap.
              className="inline-flex min-h-10 shrink-0 items-center rounded-xl px-3 text-sm font-semibold text-accent transition hover:bg-accent-soft"
            >
              Match
            </Link>
            <DeleteCvButton cvId={cv.id} fileName={cv.fileName} />
          </div>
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
        // The row is the card; inside it, the link and the Delete button sit
        // side by side. (A button may not go INSIDE a link: browsers and
        // screen readers can't tell which one a click is meant for.)
        <li
          key={m.id}
          className="flex items-center gap-1 rounded-2xl border border-line bg-surface/60 pr-1.5 transition hover:-translate-y-px hover:border-accent/40"
        >
          {/* The link fills the row (flex-1). `group` lets the arrow react
              when the link (its group) is hovered. */}
          <Link href={`/match/${m.id}`} className="group flex min-w-0 flex-1 items-center gap-4 p-3">
            <span
              className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl font-display text-lg font-extrabold ${scorePill[scoreBand(m.score)]}`}
              aria-label={`Score ${m.score}`}
            >
              {m.score}
            </span>
            <div className="min-w-0 flex-1">
              {/* line-clamp-2: up to two lines, then "…". On phones a job
                  title gets room to be read instead of being cut early. */}
              <p className="line-clamp-2 font-medium">
                {m.jobTitle}
                {m.company && <span className="text-muted"> · {m.company}</span>}
              </p>
              <p className="truncate text-xs text-muted">
                {m.cvFileName} · {dateFormat.format(m.createdAt)}
              </p>
            </div>
            <ArrowRightIcon className="h-4 w-4 shrink-0 text-muted transition group-hover:translate-x-0.5 group-hover:text-accent" />
          </Link>
          <DeleteMatchButton matchId={m.id} jobTitle={m.jobTitle} variant="icon" />
        </li>
      ))}
    </ul>
  );
}
