import { extractText } from "unpdf";

export const MAX_FILE_BYTES = 4 * 1024 * 1024;

export type CvFileErrorCode = "not-pdf" | "too-big" | "too-many-pages" | "no-text";

export class CvFileError extends Error {
    code: CvFileErrorCode;

    constructor(code: CvFileErrorCode, message: string){
        super(message);
        this.name = "CvFileError";
        this.code = code;
    }
}

function isPdf(file:Uint8Array):boolean{
    const header = new TextDecoder().decode(file.subarray(0,5));
    return header === "%PDF-"
}



export async function extractCvText(file: Uint8Array): Promise<string> {

    if(file.byteLength > MAX_FILE_BYTES){
        throw new CvFileError("too-big", "This file is bigger than 4 MB.");
    }

    if(!isPdf(file)){
        throw new CvFileError("not-pdf","This file is not a PDF")
    }


    const { text } = await extractText(file, { mergePages: true });
    return text.trim();
}
