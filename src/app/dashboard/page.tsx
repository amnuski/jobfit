// The /dashboard page: private, only for the logged-in owner.
// No "use client", so these are Server Components: they run on the server,
// can call the database, and only their HTML reaches the browser.
import { Suspense } from "react";
import { requireUser } from "@/lib/session";
import { listCvs, type CvSummary } from "@/lib/cv/queries";
import { SignOutButton } from "./sign-out-button"; // "./" = same folder
import { UploadCvForm } from "./upload-cv-form";
import { DeleteCvButton } from "./delete-cv-button";

// One shared date formatter, e.g. "29 Nov 2026". Creating it once is cheaper
// than creating a new one for every row.
const dateFormat = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" });

// Not async and doesn't read the session, so Next can prerender this part
// into the "static shell" that loads instantly.
export default function DashboardPage() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-24">
      <h1 className="text-3xl font-bold">Dashboard</h1>
      {/* With cacheComponents: true (next.config.ts), anything that reads
          cookies or the database must be inside <Suspense>, or the build
          fails. The fallback shows until the private part streams in. */}
      <Suspense fallback={<p className="mt-4">Loading…</p>}>
        <DashboardContent />
      </Suspense>
    </main>
  );
}

// An async Server Component (not exported: only used in this file).
// It can `await` data before returning its JSX.
async function DashboardContent() {
  // Redirects logged-out visitors to /sign-in before anything private is
  // produced, so their browser never receives the name, email or CVs.
  const user = await requireUser();
  // Only this user's CVs: listCvs filters by user.id.
  const cvs = await listCvs(user.id);

  return (
    // <>...</> is a fragment: groups elements without adding a <div>.
    <>
      <p className="mt-4">
        Signed in as <strong>{user.name}</strong> ({user.email})
      </p>

      <section className="mt-10">
        <h2 className="text-xl font-semibold">Upload a CV</h2>
        {/* A Server Component can render a Client Component (not the reverse). */}
        <UploadCvForm />
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-semibold">Your CVs</h2>
        <CvList cvs={cvs} />
      </section>

      <SignOutButton />
    </>
  );
}

// Props typed inline: this component receives one prop, `cvs`, an array of
// CvSummary objects (CvSummary[]).
function CvList({ cvs }: { cvs: CvSummary[] }) {
  // An "empty state": a friendly message instead of a blank space.
  if (cvs.length === 0) {
    return <p className="mt-4 text-zinc-500">No CVs yet. Upload one above.</p>;
  }

  return (
    <ul className="mt-4 flex flex-col gap-3">
      {cvs.map((cv) => (
        // The database id is a perfect React key: unique and never changes.
        // flex + justify-between: details on the left, button on the right.
        <li key={cv.id} className="flex items-start justify-between gap-4 rounded border p-4">
          <div>
            <p className="font-medium">{cv.fileName}</p>
            <p className="text-sm text-zinc-500">
              {/* Ternary for "1 page" vs "2 pages" */}
              {cv.pageCount} {cv.pageCount === 1 ? "page" : "pages"} · uploaded{" "}
              {dateFormat.format(cv.createdAt)}
            </p>
          </div>
          <DeleteCvButton cvId={cv.id} fileName={cv.fileName} />
        </li>
      ))}
    </ul>
  );
}
