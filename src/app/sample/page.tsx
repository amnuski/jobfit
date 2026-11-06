import Link from "next/link";
import { sampleCvs, type SampleCv } from "@/data/sample-cvs";

function CvCard({ cv }: { cv: SampleCv }) {
    return (
        <article className="rounded-lg border border-zinc-300 p-6">
            <h2 className="text-2xl font-semibold">{cv.name}</h2>
            <p className="mt-1">{cv.headline}</p>

            <ul className="mt-4 flex flex-wrap gap-2">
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
        <main className="mx-auto max-w-2xl px-6 py-24">
            <Link href="/" className="underline">
                Back to home
            </Link>
            <h1 className="mt-6 text-4xl font-bold">Sample CVs</h1>
            <p className="mt-4 text-lg">These people are made up. Matching is coming soon.</p>
            <div className="mt-8 flex flex-col gap-6">
                {sampleCvs.map((cv) => (
                    <CvCard key={cv.id} cv={cv} />
                ))}
            </div>
        </main>
    );
}
