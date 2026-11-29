// The /sample page: shows the fictional CVs so public visitors can see JobFit
// without logging in or uploading a real CV (keeps strangers' CVs out of the
// Gemini free tier).
// `type SampleCv` inside the braces = a type-only import.
import { sampleCvs, type SampleCv } from "@/data/sample-cvs";
import { PageHeading } from "@/components/page-heading";
import { BriefcaseIcon, ArrowRightIcon } from "@/components/icons";
import { card, chip, tint } from "@/components/ui";

// Each card gets its own avatar gradient, so the three people look distinct.
// bg-linear-to-br = a gradient from the top-left to the bottom-right corner.
const AVATAR_COLORS = [
  "bg-linear-to-br from-emerald-500 to-cyan-500",
  "bg-linear-to-br from-sky-500 to-blue-600",
  "bg-linear-to-br from-amber-400 to-rose-500",
];

// Skill chips cycle through the colors. `as const` keeps the exact names, so
// TypeScript knows each one is a valid key of `tint`.
const CHIP_COLORS = ["emerald", "sky", "amber", "rose"] as const;

// "Sam Example" → "SE". split(" ") makes ["Sam", "Example"]; we keep the
// first letter of the first two words.
function initials(name: string): string {
  return name
    .split(" ")
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
}

export default function SamplePage() {
  return (
    // No "Back to home" link: the logo in the site header goes home.
    <main className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <PageHeading
        eyebrow="Sample CVs"
        title={
          <>
            Meet the <span className="text-brand">sample candidates</span>
          </>
        }
        description="These people are made up, so you can see what JobFit works with without sharing a real CV."
      />

      {/* One column on phones, two on tablets, three on wide screens. */}
      <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {sampleCvs.map((cv, index) => (
          <CvCard key={cv.id} cv={cv} index={index} />
        ))}
      </div>
    </main>
  );
}

// One CV as a profile card. Props are destructured in the parameter:
// `{ cv, index }: { cv: SampleCv; index: number }`.
function CvCard({ cv, index }: { cv: SampleCv; index: number }) {
  // % (remainder) wraps around: index 3 uses color 0 again.
  const avatar = AVATAR_COLORS[index % AVATAR_COLORS.length];

  return (
    <article
      className={`rise ${card} flex flex-col p-6 transition duration-300 hover:-translate-y-1`}
      style={{ animationDelay: `${index * 90}ms` }}
    >
      <div className="flex items-center gap-4">
        <span
          className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl font-display text-xl font-extrabold text-white shadow-card ${avatar}`}
          aria-hidden="true"
        >
          {initials(cv.name)}
        </span>
        <div>
          <h2 className="font-display text-xl font-bold">{cv.name}</h2>
          <p className="text-sm text-muted">{cv.headline}</p>
        </div>
      </div>

      <ul className="mt-5 flex flex-wrap gap-2" aria-label="Skills">
        {/* React needs a unique `key` on each item in a list. */}
        {cv.skills.map((skill, i) => (
          <li key={skill} className={`${chip} ${tint[CHIP_COLORS[i % CHIP_COLORS.length]]}`}>
            {skill}
          </li>
        ))}
      </ul>

      {/* Experience as a small timeline: a line on the left with a dot per job. */}
      <div className="mt-6 space-y-5 border-l-2 border-line pl-5">
        {cv.experience.map((job) => (
          <section key={job.role} className="relative">
            {/* The dot, placed on the line with a negative left offset. */}
            <span className="absolute top-1.5 -left-[27px] h-3 w-3 rounded-full border-2 border-surface bg-accent" aria-hidden="true" />
            <h3 className="flex items-center gap-2 font-semibold">
              <BriefcaseIcon className="h-4 w-4 text-muted" />
              {job.role}
            </h3>
            <p className="text-sm text-muted">
              {job.company} · {job.years}
            </p>
            <ul className="mt-2 space-y-1.5 text-sm">
              {job.highlights.map((highlight) => (
                <li key={highlight} className="flex gap-2">
                  <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-muted" aria-hidden="true" />
                  {highlight}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      {/* portfolioUrl is optional (string | undefined), so only render the
          link when it exists. mt-auto pushes it to the card's bottom. */}
      {cv.portfolioUrl && (
        <a
          href={cv.portfolioUrl}
          className="mt-auto inline-flex items-center gap-1.5 pt-6 text-sm font-semibold text-accent hover:underline"
        >
          View portfolio
          <ArrowRightIcon className="h-4 w-4" />
        </a>
      )}
    </article>
  );
}
