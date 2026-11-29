// Limits for uploaded CVs, in their own file so the browser's upload form can
// use them too (for instant feedback) without also downloading the PDF
// library that extract.ts loads. The server still checks every file.

// 4 MB in bytes (1 KB = 1024 bytes, 1 MB = 1024 KB). Vercel's free plan rejects
// request bodies over 4.5 MB, so we stay safely under that.
export const MAX_FILE_BYTES = 4 * 1024 * 1024;

// A real CV is 1-3 pages; anything over 10 is probably the wrong file.
export const MAX_PAGES = 10;

// How many CVs one person can keep. Plenty for different job types, and it
// keeps the free database small once anyone can sign up.
export const MAX_CVS_PER_USER = 5;
