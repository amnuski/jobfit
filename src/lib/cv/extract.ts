import { extractText, getDocumentProxy } from "unpdf";

export const MAX_FILE_BYTES = 4 * 1024 * 1024;
export const MAX_PAGES = 10;

export type CvFileErrorCode = "not-pdf" | "too-big" | "too-many-pages" | "no-text";

export class CvFileError extends Error {
    code: CvFileErrorCode;

    constructor(code: CvFileErrorCode, message: string) {
        super(message);
        this.name = "CvFileError";
        this.code = code;
    }
}

function isPdf(file: Uint8Array): boolean {
    const header = new TextDecoder().decode(file.subarray(0, 5));
    return header === "%PDF-";
}

async function openPdf(file: Uint8Array) {
  try {
    return await getDocumentProxy(file);
  } catch {
    throw new CvFileError("not-pdf", "This PDF is damaged and can't be opened.");
  }
}





export async function extractCvText(file: Uint8Array): Promise<string> {

    if (file.byteLength > MAX_FILE_BYTES) {
        throw new CvFileError("too-big", "This file is bigger than 4 MB.");
    }

    if (!isPdf(file)) {
        throw new CvFileError("not-pdf", "This file is not a PDF")
    }

    




    const pdf = await openPdf(file)
    if (pdf.numPages > MAX_PAGES) {
        throw new CvFileError(
            "too-many-pages",
            `This PDF has ${pdf.numPages} pages. The limit is ${MAX_PAGES}.`,
        );
    }

    const { text } = await extractText(pdf, { mergePages: true });
    const cleanText = text.trim();
    if (cleanText === "") {
        throw new CvFileError(
            "no-text",
            "No text found in this PDF. It may be a scanned image. Please upload a PDF with selectable text.",
        );
    }

    return cleanText;
}
