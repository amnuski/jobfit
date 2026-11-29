// DELETE /api/cv/[id]: deletes one of the logged-in user's CVs.
// The folder name [id] (with square brackets) is a "dynamic segment": for the
// URL /api/cv/0f8e...-...-...., Next gives us params.id = "0f8e...".
import { getUser } from "@/lib/session";
import { deleteCv } from "@/lib/cv/queries";
import { isUuid } from "@/lib/ids";

// The first parameter is the request, which we don't need here. The leading
// underscore in `_request` tells readers (and ESLint) it's unused on purpose.
// RouteContext<"/api/cv/[id]"> is a type Next generates from our folder
// names, so TypeScript knows params contains `id: string`.
export async function DELETE(_request: Request, ctx: RouteContext<"/api/cv/[id]">) {
  const user = await getUser();
  if (!user) {
    return Response.json({ error: "Please sign in first." }, { status: 401 });
  }

  // In Next 15+, params is a Promise, so it needs `await`.
  const { id } = await ctx.params;

  // deleteCv only deletes the row when the id AND the user match. For a bad
  // id, a missing CV or another user's CV we give the same 404 reply, so
  // nobody can find out which CV ids exist in other accounts.
  // isUuid first: Postgres would throw a 500 for an id like "hello".
  if (!isUuid(id) || !(await deleteCv(user.id, id))) {
    return Response.json({ error: "CV not found." }, { status: 404 });
  }

  // 204 = "No Content": it worked, and there is nothing to send back.
  // A 204 must have no body, so we pass null instead of using Response.json.
  return new Response(null, { status: 204 });
}
