// What a match result LOOKS like: the score, the skills you have (with proof
// from your CV), the gaps (with tips), why the score is what it is, and what
// was hidden from Gemini.
// It only displays the data it's given, so it can show a saved match (the
// /match/[id] page) or, later, a ready-made sample match for visitors.
// A Server Component: plain HTML, no JavaScript in the browser.
import Link from "next/link";
import type { ReactNode } from "react";
import { countPoints } from "@/lib/match/process";
import type { MatchResult, SkillImportance } from "@/lib/match/types";
import { ScoreRing, scoreBand, scorePill, type ScoreBand } from "./score-ring";
import { CheckIcon, CrossIcon, EyeOffIcon, FileIcon, SparkIcon } from "./icons";
import { button, card, chip, tint } from "./ui";

// Everything the view needs. A saved match row (plus its CV's file name) has
// exactly these fields.
export type MatchResultData = {
  jobTitle: string;
  company: string | null;
  jobDescription: string;
  score: number;
  result: MatchResult;
  model: string;
  createdAt: Date;
  cvFileName: string;
};

const dateFormat = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" });
// Joins a list the way people write it: ["a", "b", "c"] → "a, b and c".
const listFormat = new Intl.ListFormat("en-GB", { type: "conjunction" });

// A short verdict for each score band.
const VERDICT: Record<ScoreBand, string> = {
  good: "Strong fit",
  fair: "Partial fit",
  low: "Low fit",
};

// `actions` replaces the buttons at the bottom; signed-in users get "New
// match" / "Back to my CVs" by default, the public demo passes its own.
export function MatchResultView({ match, actions }: { match: MatchResultData; actions?: ReactNode }) {
  const { result } = match;
  const band = scoreBand(match.score);

  return (
    <div className="space-y-6">
      {/* 1. The headline card: score ring, verdict, job and summary. */}
      <section className={`rise relative overflow-hidden ${card} p-6 sm:p-8`}>
        {/* A soft glow in the corner for depth. */}
        <div
          aria-hidden="true"
          className="absolute -top-24 -right-24 h-64 w-64 rounded-full bg-brand opacity-10 blur-3xl dark:opacity-25"
        />
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center">
          <ScoreRing score={match.score} size={168} />
          <div className="min-w-0 flex-1">
            <span className={`${chip} ${scorePill[band]} px-3 py-1 text-sm font-semibold`}>{VERDICT[band]}</span>
            <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">{match.jobTitle}</h1>
            {/* The company on its own line, so a long title never leaves a
                lonely "·" at the end of a line. */}
            {match.company && <p className="mt-1 text-lg font-semibold text-muted">{match.company}</p>}
            <p className="mt-3 text-lg">{result.summary}</p>
            {/* items-start + shrink-0: the icon stays beside the first line of
                text, even when the text wraps on a phone. */}
            <p className="mt-3 flex items-start gap-1.5 text-sm text-muted">
              <FileIcon className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                Compared with {match.cvFileName} on {dateFormat.format(match.createdAt)}
              </span>
            </p>
          </div>
        </div>
      </section>

      {/* 2. Skills and gaps side by side on large screens. grid-cols-1 lets
          the single column shrink to a phone's width (see dashboard-view). */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className={`rise ${card} p-6`} style={{ animationDelay: "100ms" }} aria-labelledby="have-heading">
          <SectionTitle id="have-heading" count={result.skillsYouHave.length} color="emerald">
            Skills you have
          </SectionTitle>
          <ul className="mt-4 space-y-3">
            {result.skillsYouHave.map((skill) => (
              <li key={skill.name} className="rounded-2xl border border-line bg-surface/60 p-4">
                <SkillTitle name={skill.name} importance={skill.importance} kind="have" />
                {/* The quote that proves it, checked against your CV. */}
                <blockquote className="mt-2 border-l-2 border-accent/60 pl-3 text-sm text-muted italic">
                  “{skill.evidence}”
                </blockquote>
              </li>
            ))}
          </ul>
          {result.skillsYouHave.length === 0 && (
            <p className="mt-4 text-sm text-muted">None of this job&apos;s skills were found in this CV.</p>
          )}
        </section>

        <section className={`rise ${card} p-6`} style={{ animationDelay: "180ms" }} aria-labelledby="gaps-heading">
          <SectionTitle id="gaps-heading" count={result.gaps.length} color="rose">
            Skills to close the gap
          </SectionTitle>
          <ul className="mt-4 space-y-3">
            {sortRequiredFirst(result.gaps).map((gap) => (
              <li key={gap.name} className="rounded-2xl border border-line bg-surface/60 p-4">
                <SkillTitle name={gap.name} importance={gap.importance} kind="gap" />
                <p className="mt-2 flex gap-2 text-sm">
                  <SparkIcon className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  {gap.howToClose}
                </p>
                {gap.reason === "evidence-not-found" && (
                  <p className="mt-2 text-xs text-muted">
                    Gemini thought your CV shows this, but neither its quote nor the skill&apos;s name is in
                    your CV, so it isn&apos;t counted.
                  </p>
                )}
              </li>
            ))}
          </ul>
          {result.gaps.length === 0 && <p className="mt-4 text-sm text-muted">No gaps. Nice!</p>}
        </section>
      </div>

      {/* 3. Why this score + what was hidden: side by side from tablet
          width (md = 768 px) up. */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-[1.4fr_1fr]">
        <WhyThisScore result={result} score={match.score} />
        <section className={`rise ${card} p-6`} style={{ animationDelay: "300ms" }}>
          <h2 className="flex items-center gap-3 font-display text-xl font-bold">
            <span className={`grid h-9 w-9 place-items-center rounded-xl ${tint.rose}`}>
              <EyeOffIcon className="h-4 w-4" />
            </span>
            Hidden from Gemini
          </h2>
          <p className="mt-3 text-sm text-muted">{describeRedactions(result.redacted)}</p>
        </section>
      </div>

      {/* 4. The job ad, folded away. <details> is a built-in HTML open/close
          box: no JavaScript needed. */}
      <details className={`group ${card} p-6`}>
        {/* min-h-10 = 40 px tall: comfortable to tap. */}
        <summary className="flex min-h-10 cursor-pointer list-none items-center font-display text-lg font-bold">
          {/* The arrow turns when the box is open (group-open:). */}
          <span className="mr-2 inline-block transition group-open:rotate-90">›</span>
          The job description
        </summary>
        {/* whitespace-pre-wrap keeps the line breaks of the pasted ad. */}
        <p className="mt-4 text-sm whitespace-pre-wrap text-muted">{match.jobDescription}</p>
      </details>

      {/* 5. What next. */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <div className="flex flex-wrap gap-3">
          {/* ?? = use the default buttons only when no actions were passed. */}
          {actions ?? (
            <>
              <Link href="/match" className={button.primary}>
                <SparkIcon className="h-4 w-4" />
                New match
              </Link>
              <Link href="/dashboard" className={button.secondary}>
                Back to my CVs
              </Link>
            </>
          )}
        </div>
        <p className="text-xs text-muted">Analysed by {match.model}</p>
      </div>
    </div>
  );
}

// A section title with a colored count bubble.
function SectionTitle({
  id,
  count,
  color,
  children,
}: {
  id: string;
  count: number;
  color: "emerald" | "rose";
  children: string;
}) {
  return (
    <h2 id={id} className="flex items-center gap-3 font-display text-xl font-bold">
      {children}
      <span className={`${chip} ${tint[color]} text-sm`}>{count}</span>
    </h2>
  );
}

// A skill's name with a ✓ or ✗ tile and its importance. Gaps that are
// required are rose (more urgent); nice-to-have gaps are amber.
function SkillTitle({
  name,
  importance,
  kind,
}: {
  name: string;
  importance: SkillImportance;
  kind: "have" | "gap";
}) {
  const tile = kind === "have" ? tint.emerald : importance === "required" ? tint.rose : tint.amber;
  return (
    // The tile stays on the left (shrink-0); the name and the label wrap
    // together beside it, so a long skill name never strands the tile.
    <div className="flex items-start gap-2 font-semibold">
      <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg ${tile}`}>
        {kind === "have" ? <CheckIcon className="h-4 w-4" /> : <CrossIcon className="h-4 w-4" />}
      </span>
      <p className="flex min-h-7 flex-wrap items-center gap-x-2 gap-y-1">
        {name}
        <span className={`${chip} ${importance === "required" ? tint.sky : "bg-sunken text-muted"}`}>
          {importance === "required" ? "Required" : "Nice to have"}
        </span>
      </p>
    </div>
  );
}

// Explains the formula with this match's own numbers, plus a points bar.
function WhyThisScore({ result, score }: { result: MatchResult; score: number }) {
  const { earned, total } = countPoints(result.skillsYouHave, result.gaps);
  // The filled share of the bar, as a percentage (0 when there are no points).
  const percent = total === 0 ? 0 : (earned / total) * 100;

  return (
    <section className={`rise ${card} p-6`} style={{ animationDelay: "260ms" }}>
      <h2 className="font-display text-xl font-bold">Why this score</h2>
      <div className="mt-4 h-3 overflow-hidden rounded-full bg-sunken" aria-hidden="true">
        {/* The width comes from the data, so it's an inline style. */}
        <div className="h-full rounded-full bg-brand" style={{ width: `${percent}%` }} />
      </div>
      <p className="mt-2 text-sm font-semibold">
        {earned} of {total} points = {score} out of 100
      </p>
      <p className="mt-3 text-sm text-muted">
        Each required skill is worth 2 points and each nice-to-have skill 1 point. A skill only counts when
        your CV shows it: through the line Gemini quoted, or the skill&apos;s own name.
      </p>
    </section>
  );
}

// A copy sorted with required gaps first. [...list] copies the array, because
// sort() changes the array it's called on, and we must not change `result`.
// The generic <T extends {...}> lets it work for any list of objects that
// have an `importance` field.
function sortRequiredFirst<T extends { importance: SkillImportance }>(list: T[]): T[] {
  const rank = (item: T) => (item.importance === "required" ? 0 : 1);
  return [...list].sort((a, b) => rank(a) - rank(b));
}

// Turns { emails: 1, phones: 1, links: 2, names: 1 } into
// "Removed from your CV before it was sent: 1 email, 1 phone number, 2 links
// and your name."
function describeRedactions(counts: MatchResult["redacted"]): string {
  const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
  const parts: string[] = [];
  if (counts.emails > 0) parts.push(plural(counts.emails, "email", "emails"));
  if (counts.phones > 0) parts.push(plural(counts.phones, "phone number", "phone numbers"));
  if (counts.links > 0) parts.push(plural(counts.links, "link", "links"));
  if (counts.names > 0) parts.push("your name");

  if (parts.length === 0) {
    return "No email, phone number, link or name was found in this CV, so nothing needed hiding.";
  }
  return `Removed from your CV before it was sent: ${listFormat.format(parts)}.`;
}
