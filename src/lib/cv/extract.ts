import { extractText } from "unpdf";

export async function extractCvText(file: Uint8Array): Promise<string> {
    const { text } = await extractText(file, { mergePages: true });
    return text.trim();
}