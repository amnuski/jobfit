// The /sample page: shows the fictional CVs so public visitors can try
// JobFit without logging in or uploading a real CV (keeps strangers' CVs out
// of the Gemini free tier).
// `type SampleCv` inside the braces = a type-only import.
import { sampleCvs, type SampleCv } from "@/data/sample-cvs";

// A small component for one CV. Props are destructured in the parameter:
// `{ cv }: { cv: SampleCv }` = "this component receives one prop, cv, of type
// SampleCv". Not exported: only used in this file.
function CvCard({ cv }: { cv: SampleCv }) {
  return (
    <article className="rounded-lg border border-zinc-300 p-6">
      <h2 className="text-2xl font-semibold">{cv.name}</h2>
      <p className="mt-1">{cv.headline}</p>

      <ul className="mt-4 flex flex-wrap gap-2">
        {/* .map turns each skill into an <li>. React needs a unique `key` on
            each item in a list to track it between renders. */}
        {cv.skills.map((skill) => (
          <li key={skill} className="rounded bg-zinc-200 px-2 py-1 text-sm text-black">
            {skill}
          </li>
        ))}
      </ul>

      {cv.experience.map((job) => (
        <section key={job.role} className="mt-4">
          <h3 className="font-semibold">
            {job.role}, {job.company}
          </h3>
          <p className="text-sm">{job.years}</p>
          <ul className="mt-2 list-disc pl-5">
            {job.highlights.map((highlight) => (
              <li key={highlight}>{highlight}</li>
            ))}
          </ul>
        </section>
      ))}

      {/* portfolioUrl is optional (string | undefined), so only render the
          link when it exists. */}
      {cv.portfolioUrl && (
        <a href={cv.portfolioUrl} className="mt-4 block underline">
          View portfolio
        </a>
      )}
    </article>
  );
}

export default function SamplePage() {
  return (
    // No "Back to home" link: the logo in the site header goes home.
    <main className="mx-auto max-w-2xl px-6 py-12">
      <h1 className="text-4xl font-bold">Sample CVs</h1>
      <p className="mt-4 text-lg">
        These people are made up, so you can see what JobFit works with without sharing a real CV.
      </p>
      <div className="mt-8 flex flex-col gap-6">
        {sampleCvs.map((cv) => (
          <CvCard key={cv.id} cv={cv} />
        ))}
      </div>
    </main>
  );
}
