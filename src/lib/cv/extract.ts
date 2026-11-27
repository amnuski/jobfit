// Reads the text out of an uploaded CV PDF, and rejects files we can't or
// shouldn't process. Only the extracted text is ever stored, never the PDF.
import { extractText, getDocumentProxy } from "unpdf";

// 4 MB in bytes (1 KB = 1024 bytes, 1 MB = 1024 KB). Vercel's free plan rejects
// request bodies over 4.5 MB, so we stay safely under that.
// Exported so the tests use the same number and never get out of sync.
export const MAX_FILE_BYTES = 4 * 1024 * 1024;

// A real CV is 1-3 pages; anything over 10 is probably the wrong file.
export const MAX_PAGES = 10;

// A union of literal types: a CvFileErrorCode can only be one of these exact
// four strings. A typo like "too-bigg" is a red error in VS Code.
export type CvFileErrorCode = "not-pdf" | "too-big" | "too-many-pages" | "no-text";

// Our own error type. `extends Error` means it is still a normal error (it has
// .message and a stack trace), plus a `code` so the upload page can tell
// "too big" apart from "not a PDF" and show the right message.
export class CvFileError extends Error {
  // Class field declaration: TypeScript needs the field and its type declared.
  code: CvFileErrorCode;

  constructor(code: CvFileErrorCode, message: string) {
    super(message); // must call the parent Error constructor before using `this`
    this.name = "CvFileError"; // prints as "CvFileError: ..." in logs
    this.code = code;
  }
}

// What extractCvText gives back. A `type` for an object shape: callers get
// both fields, and TypeScript checks they use them correctly.
export type ExtractedCv = {
  text: string;
  pageCount: number;
};



// Private helper (not exported). Every real PDF starts with the bytes "%PDF-",
// so a photo renamed to .pdf is caught here, before the expensive parsing.
function isPdf(file: Uint8Array): boolean {
  // subarray(0, 5) = a cheap view of the first 5 bytes (not a copy).
  // Careful: (0, 5) with a comma. (0.5) was a real bug we hit in Lesson 9.
  const header = new TextDecoder().decode(file.subarray(0, 5));
  return header === "%PDF-";
}

// Opens the PDF. A file can start with "%PDF-" but still be broken inside;
// the library then throws its own confusing error, so we "wrap" it in ours.
// The return type is inferred: Promise<PDFDocumentProxy>.
async function openPdf(file: Uint8Array) {
  try {
    // `return await` is required here: without `await`, the promise would fail
    // after leaving the try block, and the catch would never run.
    return await getDocumentProxy(file);
  } catch {
    // No `(err)`: we don't need the original error, we replace it.
    throw new CvFileError("not-pdf", "This PDF is damaged and can't be opened.");
  }
}

// The main function. Takes the raw bytes of a file and returns its text,
// or throws a CvFileError. Checks run cheapest first ("fail fast").
export async function extractCvText(file: Uint8Array): Promise<ExtractedCv> {
  // 1. Size: just reading a number, the cheapest check.
  if (file.byteLength > MAX_FILE_BYTES) {
    throw new CvFileError("too-big", "This file is bigger than 4 MB.");
  }

  // 2. Header: only looks at the first 5 bytes.
  if (!isPdf(file)) {
    throw new CvFileError("not-pdf", "This file is not a PDF");
  }

  // 3. Open the PDF without reading text yet, so we can reject a 500-page
  //    file before spending time reading all its pages.
  const pdf = await openPdf(file);
  if (pdf.numPages > MAX_PAGES) {
    throw new CvFileError(
      "too-many-pages",
      `This PDF has ${pdf.numPages} pages. The limit is ${MAX_PAGES}.`,
    );
  }

  // 4. Read the text. With mergePages: true, TypeScript's overloads know
  //    `text` is one string (without it, it would be string[], one per page).
  const { text } = await extractText(pdf, { mergePages: true });

  // Postgres text columns can't store the "null character" (\u0000), which
  // some PDFs contain; the database insert would fail. Remove it, then trim:
  // a scanned PDF may return only spaces or line breaks.
  const cleanText = text.replaceAll("\u0000", "").trim();
  if (cleanText === "") {
    throw new CvFileError(
      "no-text",
      "No text found in this PDF. It may be a scanned image. Please upload a PDF with selectable text.",
    );
  }

  // Return both: the text to store, and the page count we already know.
  return { text: cleanText, pageCount: pdf.numPages };
}
