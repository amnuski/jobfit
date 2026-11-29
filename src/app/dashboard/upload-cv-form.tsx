// The "Upload a CV" drop zone. A Client Component, because it reacts to
// dragging, dropping and choosing a file.
// Drop a PDF on it (or click it to browse) and the upload starts by itself:
// no extra Upload button to press.
"use client";

import { useState, type ChangeEvent, type DragEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { MAX_CVS_PER_USER, MAX_FILE_BYTES } from "@/lib/cv/limits";
import { CheckIcon, UploadIcon } from "@/components/icons";

// What the zone is doing right now. A "discriminated union": each state has a
// `kind`, and TypeScript knows which other fields exist for each kind (only
// "error" has a message, for example).
type Status =
  | { kind: "idle" }
  | { kind: "uploading"; fileName: string }
  | { kind: "done"; fileName: string }
  | { kind: "error"; message: string };

// isFull: the user already has the maximum number of CVs.
export function UploadCvForm({ isFull = false }: { isFull?: boolean }) {
  const router = useRouter();
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [isDragging, setIsDragging] = useState(false);

  async function upload(file: File) {
    // Quick checks in the browser, for instant feedback. The server checks
    // again (anyone can skip the browser), and also checks the page count
    // and that the PDF has text.
    if (!file.name.toLowerCase().endsWith(".pdf")) {
      setStatus({ kind: "error", message: "Please choose a PDF file." });
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setStatus({ kind: "error", message: "This file is bigger than 4 MB." });
      return;
    }

    setStatus({ kind: "uploading", fileName: file.name });
    // The server finds the file with formData.get("file"). fetch sets the
    // right "multipart/form-data" header for file uploads by itself.
    const formData = new FormData();
    formData.append("file", file);
    const response = await fetch("/api/cv", { method: "POST", body: formData });

    if (!response.ok) {
      // 413 = "Content Too Large": Vercel rejects bodies over 4.5 MB before
      // our code runs, and that reply isn't JSON, so handle it first.
      if (response.status === 413) {
        setStatus({ kind: "error", message: "This file is bigger than 4 MB." });
        return;
      }
      // Our route replies { error: "..." }. `.catch(() => null)` turns a
      // reply that isn't valid JSON into null instead of crashing.
      const body: { error?: string } | null = await response.json().catch(() => null);
      setStatus({ kind: "error", message: body?.error ?? "Upload failed. Please try again." });
      return;
    }

    setStatus({ kind: "done", fileName: file.name });
    // Re-runs the dashboard's Server Components on the server and updates the
    // page without a full reload, so the new CV appears in the list.
    router.refresh();
  }

  // The file picker (click to browse).
  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]; // ?.[0] = the first file, if any
    // Empty the input, so choosing the same file again still fires onChange.
    event.target.value = "";
    if (file) upload(file);
  }

  // Drag and drop. preventDefault() on dragover is what allows dropping
  // (otherwise the browser would open the PDF itself).
  function handleDragOver(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setIsDragging(true);
  }

  function handleDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files[0];
    if (file) upload(file);
  }

  const isUploading = status.kind === "uploading";

  // At the limit: explain instead of showing a drop zone that would fail.
  if (isFull) {
    return (
      <p className="rounded-3xl border-2 border-dashed border-line px-6 py-8 text-center text-sm text-muted">
        You have {MAX_CVS_PER_USER} CVs, the most you can keep. Delete one below to upload another.
      </p>
    );
  }

  return (
    <div>
      {/* A <label> wrapping the file input: clicking anywhere in the zone
          opens the file picker, with no JavaScript needed for that.
          has-[input:focus-visible]: = show the focus ring on the zone when
          the hidden input inside it is reached with the Tab key. */}
      <label
        onDragOver={handleDragOver}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-3xl border-2 border-dashed px-6 py-10 text-center transition has-[input:focus-visible]:ring-4 has-[input:focus-visible]:ring-accent/30 ${
          isDragging
            ? "scale-[1.01] border-accent bg-accent-soft"
            : "border-line bg-surface/60 hover:border-accent/60 hover:bg-accent-soft/40"
        } ${isUploading ? "pointer-events-none opacity-70" : ""}`}
      >
        {/* sr-only = hidden on screen but still usable by keyboard and
            screen readers. */}
        <input
          type="file"
          accept="application/pdf,.pdf"
          onChange={handleChange}
          disabled={isUploading}
          className="sr-only"
        />
        <span className="grid h-14 w-14 place-items-center rounded-2xl bg-brand text-on-brand shadow-[0_10px_30px_-12px_rgb(14_116_144/0.75)]">
          {/* animate-bounce while uploading, as a "working" sign. */}
          <UploadIcon className={`h-6 w-6 ${isUploading ? "animate-bounce" : ""}`} />
        </span>
        <span className="mt-4 font-semibold">
          {isUploading ? `Uploading ${status.fileName}…` : "Drop your CV here, or click to browse"}
        </span>
        <span className="mt-1 text-sm text-muted">PDF with selectable text · up to 4 MB and 10 pages</span>
      </label>
      {/* The privacy notice, where people decide to share their CV. */}
      <p className="mt-2 text-xs text-muted">
        Only the text is kept, never the file. When you run a match, it&apos;s sent to Google&apos;s Gemini
        without your contact details.{" "}
        <Link href="/privacy" className="font-semibold text-accent hover:underline">
          Privacy
        </Link>
      </p>

      {/* aria-live="polite": screen readers announce changes to this text. */}
      <div aria-live="polite" className="mt-3 min-h-6 text-sm">
        {status.kind === "error" && (
          <p role="alert" className="rounded-xl bg-bad-soft px-3 py-2 text-bad">
            {status.message}
          </p>
        )}
        {status.kind === "done" && (
          <p className="flex items-center gap-2 text-accent">
            <CheckIcon className="h-4 w-4" />
            {status.fileName} uploaded.
          </p>
        )}
      </div>
    </div>
  );
}
