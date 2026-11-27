// Tests for extractCvText. Run with `npm run test`.
// Each test follows Arrange (prepare input), Act (call the function),
// Assert (check the result), separated by blank lines.
import { readFile } from "node:fs/promises"; // Node's built-in file reader
import { describe, expect, it } from "vitest";
import { extractCvText, MAX_FILE_BYTES, CvFileError } from "./extract";

// Helper so each test doesn't repeat the read-and-convert lines.
// The path is relative to where `npm run test` runs: the project root.
async function readFixture(name: string): Promise<Uint8Array> {
  const fileBuffer = await readFile(`src/lib/cv/__fixtures__/${name}`);
  // readFile returns a Node Buffer. TypeScript accepts a Buffer as a
  // Uint8Array, but the PDF library rejects it at runtime, so we copy it
  // into a plain Uint8Array. (Types don't catch every runtime rule.)
  return new Uint8Array(fileBuffer);
}

// describe groups related tests under one name.
describe("extractCvText", () => {
  // The "happy path": good input is accepted. This test is what caught the
  // subarray(0.5) bug, so always test good input as well as bad input.
  it("reads the text from the PDF CV", async () => {
    const fileBuffer = await readFile("src/lib/cv/__fixtures__/Sam-Example.pdf");
    const pdfBytes = new Uint8Array(fileBuffer);

    // extractCvText now returns an object, so destructure both fields.
    const { text, pageCount } = await extractCvText(pdfBytes);

    // toContain, not an exact match: PDFs can add extra spaces or line breaks.
    expect(text).toContain("Junior");
    expect(text).toContain("JavaScript");
    // toBe = exact equality. Sam-Example.pdf is a 1-page CV.
    expect(pageCount).toBe(1);
  });

  it("rejects a file that is not a PDF", async () => {
    // TextEncoder turns text into bytes: a fake "file" with no PDF header.
    const notPdf = new TextEncoder().encode("Hello, I am a text file");

    // No `await` here on purpose: we keep the Promise and hand it to expect.
    const result = extractCvText(notPdf);

    // .rejects = "I expect this Promise to fail".
    await expect(result).rejects.toThrow(CvFileError); // with OUR error type
    await expect(result).rejects.toHaveProperty("code", "not-pdf"); // the right check
  });

  it("rejects a file bigger than 4 MB", async () => {
    // Exactly one byte over the limit: testing the boundary.
    const hugeFile = new Uint8Array(MAX_FILE_BYTES + 1);

    const result = extractCvText(hugeFile);

    await expect(result).rejects.toHaveProperty("code", "too-big");
  });

  it("rejects a PDF with more than 10 pages", async () => {
    const pdfBytes = await readFixture("too-many-pages.pdf"); // 11 pages

    const result = extractCvText(pdfBytes);

    await expect(result).rejects.toHaveProperty("code", "too-many-pages");
  });

  it("rejects a PDF with no text, like a scanned image", async () => {
    // A blank page has no text layer, just like a scan, so it stands in for one.
    const pdfBytes = await readFixture("blank.pdf");

    const result = extractCvText(pdfBytes);

    await expect(result).rejects.toHaveProperty("code", "no-text");
  });

  it("rejects a damaged PDF that has a valid header", async () => {
    // Passes the "%PDF-" header check but is broken inside. Written test-first
    // (TDD): we watched it fail before adding openPdf's try/catch.
    const brokenPdf = new TextEncoder().encode("%PDF-this is not really a pdf");

    const result = extractCvText(brokenPdf);

    await expect(result).rejects.toHaveProperty("code", "not-pdf");
  });
});
