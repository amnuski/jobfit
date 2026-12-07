// The /privacy page: what JobFit stores, what it sends to Google's Gemini,
// and how to delete your data, in plain words. Static: Next prerenders it.
// Keep it TRUE: update it whenever the app changes what it stores or sends.
import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { PageHeading } from "@/components/page-heading";
import { card } from "@/components/ui";
import { MAX_CVS_PER_USER } from "@/lib/cv/limits";
import { MAX_MATCHES_PER_DAY } from "@/lib/match/limits";

export const metadata: Metadata = {
  title: "Privacy · JobFit",
  description: "What JobFit stores, what it sends to Google's Gemini, and how to delete your data.",
};

export default function PrivacyPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6">
      <PageHeading
        eyebrow="Privacy"
        title="Your data, in plain words"
        description="Last updated 3 December 2026."
      />

      <div className="mt-10 space-y-5">
        <Section title="What JobFit keeps">
          <li>Your account: your name and email address, so you can sign in.</li>
          <li>
            Your CVs <strong>as text only</strong>. The PDF file itself is read once and never stored.
          </li>
          <li>Your matches: the job ad you pasted and the result.</li>
          <li>Nothing is sold, and nothing is used for advertising.</li>
        </Section>

        <Section title="What is sent to Google's Gemini">
          <li>
            Only when you run a match: your CV text and the job ad. Uploading a CV on its own sends
            nothing.
          </li>
          <li>
            Before sending, JobFit removes <strong>email addresses, phone numbers, links and your name</strong>{" "}
            from the CV text. Other details, such as a home address, are not removed automatically; take
            them out of your PDF if you prefer.
          </li>
          <li>
            JobFit uses Gemini&apos;s <strong>free tier</strong>. Google may use what is sent to improve its
            products, and people at Google may review it. Don&apos;t include anything you wouldn&apos;t want
            reviewed.
          </li>
        </Section>

        <Section title="Limits">
          <li>
            Up to {MAX_CVS_PER_USER} CVs per person, and {MAX_MATCHES_PER_DAY} matches per person per day.
          </li>
          <li>
            A shared daily limit for everyone together, because all users share one free Gemini quota.
          </li>
        </Section>

        <Section title="Deleting your data">
          <li>
            You can delete any CV on your dashboard at any time. Deleting a CV also deletes all its
            matches.
          </li>
          <li>
            On the <Link href="/settings" className="font-medium text-accent hover:underline">Settings</Link>{" "}
            page, &quot;Delete my account&quot; removes your account, all your CVs and all your matches
            straight away.
          </li>
          <li>
            For the daily limits, JobFit counts when each match was run. These counts hold no CV text and no
            job ad, and when you delete your account they no longer point to you.
          </li>
        </Section>

        <Section title="Cookies and storage">
          <li>One cookie keeps you signed in. There are no tracking or advertising cookies.</li>
          <li>Your light or dark theme choice is saved in your own browser only.</li>
        </Section>

        <Section title="Where it runs">
          <li>The website runs on Vercel and the database on Neon, both in the United States.</li>
        </Section>
      </div>

      <p className="mt-10 text-sm text-muted">
        Want to see JobFit without sharing a CV?{" "}
        <Link href="/sample" className="font-semibold text-accent hover:underline">
          Try the demo with made-up CVs
        </Link>
        .
      </p>
    </main>
  );
}

// One titled card with a bullet list.
function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className={`rise ${card} p-6`}>
      <h2 className="font-display text-xl font-bold">{title}</h2>
      <ul className="mt-3 list-disc space-y-2 pl-5 text-muted marker:text-accent">{children}</ul>
    </section>
  );
}
