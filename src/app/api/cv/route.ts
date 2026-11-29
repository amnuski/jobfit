// POST /api/cv: receives an uploaded CV PDF, extracts its text, and saves the
// text (never the PDF itself) for the logged-in user.
// A route.ts file is an API endpoint, not a page. Each exported function is
// named after the HTTP method it handles (GET, POST, DELETE, ...).
// We use a Route Handler instead of a Server Action because Server Actions
// limit request bodies to 1 MB by default, and CVs can be up to 4 MB.
import { getUser } from "@/lib/session";
import { CvFileError, extractCvText } from "@/lib/cv/extract";
import { countCvs, createCv } from "@/lib/cv/queries";
import { MAX_CVS_PER_USER } from "@/lib/cv/limits";

// Long file names are cut to this length, so the list stays readable and
// nobody can store a huge string in the file_name column.
const MAX_FILE_NAME_LENGTH = 200;

// `request: Request` is the standard Web Request type, the same one fetch() uses.
export async function POST(request: Request) {
  // 1. Who is asking? Checked first, before reading the file, so strangers
  //    can't make our server do any work.
  const user = await getUser();
  if (!user) {
    // Response.json(body, { status }) builds a JSON reply with that status
    // code. 401 = "Unauthorized" (really means "not signed in").
    return Response.json({ error: "Please sign in first." }, { status: 401 });
  }

  // 1b. Room for another CV? Checked before reading the file (up to 4 MB),
  //     so a full account costs the server no work. 409 = "Conflict": the
  //     request is fine, but clashes with the current state (5 CVs already).
  if ((await countCvs(user.id)) >= MAX_CVS_PER_USER) {
    return Response.json(
      { error: `You can keep up to ${MAX_CVS_PER_USER} CVs. Delete one to upload another.` },
      { status: 409 },
    );
  }

  // 2. Read the form. formData() throws if the body isn't form data at all
  //    (e.g. someone sends JSON by hand), so we turn that into a clear 400.
  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return Response.json({ error: "Send the CV as a form upload." }, { status: 400 });
  }

  // formData.get("file") has the type FormDataEntryValue | null, which means
  // File | string | null. `instanceof File` narrows it to a File, so after
  // this check TypeScript lets us use file.name and file.arrayBuffer().
  const file = formData.get("file");
  if (!(file instanceof File)) {
    // 400 = "Bad Request": the client sent something wrong.
    return Response.json({ error: "Choose a PDF file to upload." }, { status: 400 });
  }

  // 3. Turn the file into raw bytes. arrayBuffer() gives an ArrayBuffer (a
  //    block of memory); Uint8Array is a view of it as a list of bytes,
  //    which is the type extractCvText expects.
  const bytes = new Uint8Array(await file.arrayBuffer());

  // 4. Extract the text. extractCvText throws a CvFileError for files we
  //    reject (too big, not a PDF, too many pages, no text).
  let extracted;
  try {
    extracted = await extractCvText(bytes);
  } catch (error) {
    if (error instanceof CvFileError) {
      // Send the code too, so the browser could react to a specific problem.
      return Response.json({ error: error.message, code: error.code }, { status: 400 });
    }
    // Anything else is a bug on our side, not the user's fault. Re-throwing
    // makes Next reply "500 Internal Server Error" and log the real error.
    throw error;
  }

  // 5. Save it. `file.name.trim() || "cv.pdf"`: `||` uses the fallback when
  //    the name is an empty string.
  const fileName = (file.name.trim() || "cv.pdf").slice(0, MAX_FILE_NAME_LENGTH);
  const saved = await createCv({
    userId: user.id, // from the session, never from the form: users can't
    fileName, //        upload a CV into someone else's account
    content: extracted.text,
    pageCount: extracted.pageCount,
  });

  // 201 = "Created": the standard reply when something new was saved.
  return Response.json({ cv: saved }, { status: 201 });
}
