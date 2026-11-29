// The home page ("/"). A Server Component (no "use client"): it ships no
// JavaScript of its own, just HTML and CSS, so it loads fast. It reads no
// data, so Next prerenders it at build time; only the header's links (which
// depend on who is visiting) are filled in per request.
// Link does client-side navigation: going to /sample doesn't reload the page.
import Link from "next/link";
import type { ReactNode } from "react";
import { ScoreRing } from "@/components/score-ring";
import { button, card, chip, tint } from "@/components/ui";
import { ArrowRightIcon, CheckIcon, CrossIcon, ListIcon, ShieldIcon, TargetIcon } from "@/components/icons";
import { findSampleJob } from "@/data/sample-jobs";
import { findSampleMatch } from "@/data/sample-matches";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 sm:px-6">
      <Hero />
      <HowItWorks />
      <Features />
      <CallToAction />
    </main>
  );
}

// --- 1. Hero: the headline, the buttons, and an example result -------------

function Hero() {
  return (
    // lg:grid-cols-[1.1fr_1fr] = from large screens up, two columns where the
    // text column is a bit wider; stacked on phones and tablets.
    <section className="grid items-center gap-14 py-14 lg:grid-cols-[1.1fr_1fr] lg:py-24">
      <div>
        {/* Each part has class "rise" and a growing delay, so they appear
            one after another when the page loads. */}
        <p className={`rise glass ${chip} px-3 py-1.5 text-muted`}>
          {/* A pulsing green dot: "live". */}
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
          </span>
          Free · AI-powered · Private by design
        </p>

        <h1
          className="rise mt-6 font-display text-5xl font-extrabold leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl"
          style={{ animationDelay: "80ms" }}
        >
          See how well your CV <span className="text-brand">fits the job</span>, in seconds.
        </h1>

        <p className="rise mt-6 max-w-xl text-lg text-muted" style={{ animationDelay: "160ms" }}>
          Paste any job ad. JobFit scores your CV, shows the skills you have with proof from your own
          CV, and gives a practical tip for every gap.
        </p>

        <div className="rise mt-8 flex flex-wrap gap-3" style={{ animationDelay: "240ms" }}>
          <Link href="/sample" className={`${button.primary} px-6 py-3 text-base`}>
            Try a sample match
            <span aria-hidden="true">→</span>
          </Link>
          <Link href="/sign-in" className={`${button.secondary} px-6 py-3 text-base`}>
            Sign in
          </Link>
        </div>

        <ul
          className="rise mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted"
          style={{ animationDelay: "320ms" }}
        >
          {["Contact details hidden", "Stored as text, never files", "Free to use"].map((point) => (
            <li key={point} className="flex items-center gap-2">
              <CheckIcon className="h-4 w-4 text-accent" />
              {point}
            </li>
          ))}
        </ul>
      </div>

      <HeroPreview />
    </section>
  );
}

// The demo pair shown on the home page: a real saved result (sample-matches.ts).
const PREVIEW = { cvId: "sam", jobId: "frontend-developer" };

// An example result, drawn with HTML (not an image), so visitors see at a
// glance what JobFit gives them. It uses a REAL saved demo result, and the
// whole card links to that result's full page.
function HeroPreview() {
  const job = findSampleJob(PREVIEW.jobId);
  const match = findSampleMatch(PREVIEW.cvId, PREVIEW.jobId);
  if (!job || !match) return null; // a test makes sure this pair exists

  const skills = match.result.skillsYouHave.slice(0, 4); // the first four proven skills
  // Show a required gap if there is one, otherwise any gap.
  const gap = match.result.gaps.find((g) => g.importance === "required") ?? match.result.gaps[0];
  const proof = skills[0]?.evidence;

  return (
    <div className="rise relative mx-auto w-full max-w-md" style={{ animationDelay: "200ms" }}>
      {/* Colored glows behind the card. blur-3xl softens them into light. */}
      <div aria-hidden="true" className="absolute -top-10 -left-8 h-48 w-48 rounded-full bg-emerald-400/50 blur-3xl" />
      <div aria-hidden="true" className="absolute -right-10 -bottom-8 h-56 w-56 rounded-full bg-sky-400/50 blur-3xl" />
      <div aria-hidden="true" className="absolute top-1/2 -right-16 h-32 w-32 rounded-full bg-rose-400/40 blur-3xl" />
      <div aria-hidden="true" className="absolute -bottom-12 left-10 h-28 w-28 rounded-full bg-amber-300/40 blur-3xl" />

      {/* A tilted "CV page" peeking out behind the card (echoes the logo). */}
      <div
        aria-hidden="true"
        className="absolute -top-6 -left-6 h-[85%] w-[78%] -rotate-6 rounded-3xl border border-line bg-surface/80 p-6 shadow-card"
      >
        <div className="h-3 w-24 rounded-full bg-sunken" />
        <div className="mt-4 h-2 w-40 rounded-full bg-sunken" />
        <div className="mt-2 h-2 w-32 rounded-full bg-sunken" />
        <div className="mt-2 h-2 w-36 rounded-full bg-sunken" />
      </div>

      {/* The result card itself, gently floating up and down, and a link to
          the full demo result. Solid (not glass), so the tilted page behind
          it doesn't show through. */}
      <Link
        href={`/sample/${PREVIEW.cvId}/${PREVIEW.jobId}`}
        className="float group relative block rounded-3xl border border-line bg-surface p-6 shadow-card transition hover:border-accent/40"
      >
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-wider text-muted uppercase">Example · Sam Example</p>
            <p className="mt-1 font-display text-xl font-bold">{job.title}</p>
            <p className="text-sm text-muted">{job.company}</p>
          </div>
          <ScoreRing score={match.score} size={104} />
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {skills.map((skill) => (
            <span key={skill.name} className={`${chip} ${tint.emerald}`}>
              <CheckIcon className="h-3.5 w-3.5" />
              {skill.name}
            </span>
          ))}
          {gap && (
            <span className={`${chip} ${tint.amber}`}>
              <CrossIcon className="h-3.5 w-3.5" />
              {gap.name}
            </span>
          )}
        </div>

        {proof && (
          <figure className="mt-6 rounded-2xl bg-sunken/70 p-4">
            <figcaption className="text-xs font-semibold text-muted">Proof from the CV</figcaption>
            <blockquote className="mt-1 text-sm italic">“{proof}”</blockquote>
          </figure>
        )}

        <p className="mt-4 flex items-center gap-1.5 text-sm font-semibold text-accent">
          See the full result
          <ArrowRightIcon className="h-4 w-4 transition group-hover:translate-x-0.5" />
        </p>
      </Link>
    </div>
  );
}

// --- 2. How it works: three numbered steps -----------------------------------

const STEPS = [
  { title: "Upload your CV", text: "A PDF with selectable text. We keep only the text, never the file." },
  { title: "Paste a job ad", text: "The whole ad: the role, the requirements and the nice-to-haves." },
  { title: "Get your fit", text: "A score, the skills you have with proof, and a tip for every gap." },
];

function HowItWorks() {
  return (
    <section className="py-12" aria-labelledby="how-heading">
      <h2 id="how-heading" className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
        How it works
      </h2>
      {/* <ol> = an ordered list: the right element for numbered steps. */}
      {/* One column on phones and small tablets; three from 768 px (md). */}
      <ol className="mt-8 grid gap-4 md:grid-cols-3">
        {STEPS.map((step, index) => (
          <li key={step.title} className={`${card} p-6`}>
            {/* The step number in a gradient circle. index starts at 0. */}
            <span className="grid h-10 w-10 place-items-center rounded-full bg-brand font-display text-lg font-extrabold text-on-brand">
              {index + 1}
            </span>
            <h3 className="mt-4 text-lg font-semibold">{step.title}</h3>
            <p className="mt-1 text-sm text-muted">{step.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

// --- 3. Features: one color each ---------------------------------------------

// Only features that EXIST are listed. "Improve your CV" and "Job tracker" get
// a card when they're built, so visitors are never promised something that
// isn't there. ReactNode = anything React can show (here, an icon).
const FEATURES: { title: string; text: string; color: keyof typeof tint; icon: ReactNode }[] = [
  {
    title: "Match score",
    text: "A 0–100 score with the reasons behind it. Required skills count double.",
    color: "emerald",
    icon: <TargetIcon className="h-6 w-6" />,
  },
  {
    title: "Proven skills and gaps",
    text: "Every skill comes with the line in your CV that proves it. Every gap comes with a tip.",
    color: "sky",
    icon: <ListIcon className="h-6 w-6" />,
  },
  {
    title: "Privacy first",
    text: "Your email, phone number, links and name are removed before anything is sent to the AI.",
    color: "rose",
    icon: <ShieldIcon className="h-6 w-6" />,
  },
];

function Features() {
  return (
    <section className="py-12" aria-labelledby="features-heading">
      <h2 id="features-heading" className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
        Everything you need to <span className="text-brand">apply with confidence</span>
      </h2>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {FEATURES.map((feature) => (
          // hover:-translate-y-1 = the card lifts slightly under the mouse.
          <div key={feature.title} className={`${card} p-6 transition duration-300 hover:-translate-y-1`}>
            <span className={`grid h-12 w-12 place-items-center rounded-2xl ${tint[feature.color]}`}>
              {feature.icon}
            </span>
            <h3 className="mt-4 text-lg font-semibold">{feature.title}</h3>
            <p className="mt-1 text-sm text-muted">{feature.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

// --- 4. A closing banner in the brand gradient --------------------------------

function CallToAction() {
  return (
    <section className="py-12 pb-20">
      <div className="relative overflow-hidden rounded-3xl bg-brand p-8 text-on-brand shadow-card sm:p-12">
        {/* A big soft white glow in the corner, for depth. */}
        <div aria-hidden="true" className="absolute -top-20 -right-20 h-64 w-64 rounded-full bg-white/20 blur-3xl" />
        <h2 className="relative font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
          Ready to see your fit?
        </h2>
        <p className="relative mt-3 max-w-xl opacity-90">
          Start with a sample CV, then sign in to compare your own CV with the jobs you want.
        </p>
        <div className="relative mt-6 flex flex-wrap gap-3">
          <Link href="/sample" className="rounded-xl bg-white px-5 py-3 text-sm font-semibold text-slate-900 transition hover:-translate-y-px">
            Try a sample match
          </Link>
          <Link href="/sign-in" className="rounded-xl border border-current/30 px-5 py-3 text-sm font-semibold transition hover:bg-white/10">
            Sign in
          </Link>
        </div>
      </div>
    </section>
  );
}
