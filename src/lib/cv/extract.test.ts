import { readFile } from "node:fs/promises";
import { describe , expect, it  } from "vitest";
import { extractCvText } from "./extract";

describe("extractCvText",()=>{
    it("reads the text from the PDF CV",async()=>{
        const fileBuffer = await readFile("src/lib/cv/__fixtures__/Sam-Example.pdf");
        const pdfBytes = new Uint8Array(fileBuffer);

        const text = await extractCvText(pdfBytes);

        expect(text).toContain("Junior");
        expect(text).toContain("JavaScript");
    });
});