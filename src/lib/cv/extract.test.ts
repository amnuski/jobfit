import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";
import { extractCvText, MAX_FILE_BYTES, CvFileError } from "./extract";

async function readFixture(name: string): Promise<Uint8Array> {
    const fileBuffer = await readFile(`src/lib/cv/__fixtures__/${name}`);
    return new Uint8Array(fileBuffer);
}

describe("extractCvText", () => {
    it("reads the text from the PDF CV", async () => {
        const fileBuffer = await readFile("src/lib/cv/__fixtures__/Sam-Example.pdf");
        const pdfBytes = new Uint8Array(fileBuffer);

        const text = await extractCvText(pdfBytes);

        expect(text).toContain("Junior");
        expect(text).toContain("JavaScript");
    });

    it("rejects a file that is not a PDF", async () => {
        const notPdf = new TextEncoder().encode("Hello, I am a text file");

        const result = extractCvText(notPdf);

        await expect(result).rejects.toThrow(CvFileError);
        await expect(result).rejects.toHaveProperty("code", "not-pdf");
    });

    it("rejects a file bigger than 4 MB", async () => {
        const hugeFile = new Uint8Array(MAX_FILE_BYTES + 1);

        const result = extractCvText(hugeFile);

        await expect(result).rejects.toHaveProperty("code", "too-big");
    });

    it("rejects a PDF with more than 10 pages", async () => {
        const pdfBytes = await readFixture("too-many-pages.pdf");

        const result = extractCvText(pdfBytes);

        await expect(result).rejects.toHaveProperty("code", "too-many-pages");
    });

    it("rejects a PDF with no text, like a scanned image", async () => {
        const pdfBytes = await readFixture("blank.pdf");

        const result = extractCvText(pdfBytes);

        await expect(result).rejects.toHaveProperty("code", "no-text");
    });

    it("rejects a damaged PDF that has a valid header", async () => {
        const brokenPdf = new TextEncoder().encode("%PDF-this is not really a pdf");

        const result = extractCvText(brokenPdf);

        await expect(result).rejects.toHaveProperty("code", "not-pdf");
    });

});