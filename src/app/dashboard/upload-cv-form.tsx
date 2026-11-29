// The "Upload a CV" form. A Client Component, because it reacts to the user
// choosing a file and clicking Upload.
"use client";

import { useState, type SubmitEvent } from "react";
import { useRouter } from "next/navigation";

export function UploadCvForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    // Save the form now: React clears event.currentTarget once this function
    // reaches its first `await`, and we need the form afterwards to reset it.
    const form = event.currentTarget;
    setError(null);
    setIsPending(true);

    // The file input has name="file", so the server finds it with
    // formData.get("file"). We send the FormData as-is: fetch sets the right
    // "multipart/form-data" header for file uploads by itself.
    const response = await fetch("/api/cv", {
      method: "POST",
      body: new FormData(form),
    });

    setIsPending(false);

    if (!response.ok) {
      // response.ok is true for status codes 200-299.
      // 413 = "Content Too Large": Vercel rejects bodies over 4.5 MB before
      // our code even runs, and that reply isn't JSON, so handle it first.
      if (response.status === 413) {
        setError("This file is bigger than 4 MB.");
        return;
      }
      // Our route replies { error: "..." }. `.catch(() => null)` turns a
      // reply that isn't valid JSON into null instead of crashing.
      const body: { error?: string } | null = await response.json().catch(() => null);
      setError(body?.error ?? "Upload failed. Please try again.");
      return;
    }

    form.reset(); // clear the chosen file, ready for the next upload
    // Re-runs the dashboard's Server Components on the server and updates the
    // page without a full reload, so the new CV appears in the list.
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-3">
      {/* accept= only filters the file picker; the server still checks the
          file, because anyone can bypass the browser. */}
      <input
        name="file"
        type="file"
        accept="application/pdf,.pdf"
        required
        className="rounded border px-3 py-2"
      />
      <p className="text-sm text-zinc-500">PDF with selectable text, up to 4 MB and 10 pages.</p>

      {error && <p role="alert" className="text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={isPending}
        className="self-start rounded bg-black px-4 py-2 text-white disabled:opacity-50"
      >
        {isPending ? "Uploading…" : "Upload"}
      </button>
    </form>
  );
}
