import Link from "next/link"


export default function Home() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-24">
      <h1 className="text-4xl font-bold">JobFit</h1>
      <p className="mt-4 text-lg">Compare your CV with any job description.</p>
      <Link href="/sample" className="mt-6 inline-block underline">
        See sample CVs
      </Link>

    </main>
  );
}
