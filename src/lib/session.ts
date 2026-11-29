// The Data Access Layer (DAL) for login: the ONE place that checks who is
// logged in. Every private page and API route checks the session itself. We
// don't rely on proxy.ts (formerly middleware) alone, because it can be skipped
// (CVE-2025-29927), and the Next docs say not to use it for authorization.

// Side-effect import: makes the build fail if a Client Component ever imports
// this file, so server code and secrets can't leak into the browser.
import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

// A named type for the "narrow user", so other files can write
// `user: SessionUser` instead of repeating the three fields.
export type SessionUser = {
  id: string;
  name: string;
  email: string;
};

// For API routes: returns the logged-in user, or null when nobody is logged
// in. The route then answers "401 Not signed in" itself, which is what a
// fetch() call expects (a redirect to an HTML page would confuse it).
export async function getUser(): Promise<SessionUser | null> {
  // The browser's cookies arrive in the request's "Cookie" header.
  // headers() is async in Next 15+, so it needs `await`.
  // getSession finds the session token in the cookie, looks it up in the
  // session table, checks it hasn't expired, and returns { user, session }
  // or null when not logged in.
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session) {
    return null;
  }

  // Return only what pages need, not the whole session with its token and IP
  // address: anything returned might end up on screen.
  return {
    id: session.user.id,
    name: session.user.name,
    email: session.user.email,
  };
}

// For pages: same check, but sends logged-out visitors to /sign-in.
export async function requireUser(): Promise<SessionUser> {
  const user = await getUser();

  if (!user) {
    // redirect() works like `throw`: it stops here. Its return type is `never`,
    // so after this `if` TypeScript narrows `user` to SessionUser.
    redirect("/sign-in");
  }

  return user;
}
