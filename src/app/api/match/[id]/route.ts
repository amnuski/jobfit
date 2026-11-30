// DELETE /api/match/[id]: deletes one of the logged-in user's matches.
// Built exactly like DELETE /api/cv/[id]; see that file for the details.
import { getUser } from "@/lib/session";
import { deleteMatch } from "@/lib/match/queries";
import { isUuid } from "@/lib/ids";

export async function DELETE(_request: Request, ctx: RouteContext<"/api/match/[id]">) {
  const user = await getUser();
  if (!user) {
    return Response.json({ error: "Please sign in first." }, { status: 401 });
  }

  const { id } = await ctx.params;

  // A bad id, a missing match and someone else's match all get the same 404,
  // so nobody can find out which match ids exist in other accounts.
  if (!isUuid(id) || !(await deleteMatch(user.id, id))) {
    return Response.json({ error: "Match not found." }, { status: 404 });
  }

  return new Response(null, { status: 204 }); // deleted; nothing to send back
}
