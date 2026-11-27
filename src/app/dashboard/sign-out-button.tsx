// A small Client Component: only the interactive button runs in the browser,
// while the rest of the dashboard stays a Server Component.
// This file isn't a URL: only page.tsx and route.ts files become routes, so
// it can live next to the page that uses it (colocation).
"use client";

import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

// Named export (not default): imports must use the real name, which makes
// searching and renaming easier. Only pages need `export default`.
export function SignOutButton() {
  const router = useRouter();

  async function handleClick() {
    // POSTs to /api/auth/sign-out: the server DELETES the session row, so the
    // old cookie stops working everywhere, even if someone copied it.
    await authClient.signOut();
    router.push("/sign-in");
    // Throw away Next's in-browser copy of visited pages, so the Back button
    // can't show a stale dashboard that looks signed in.
    router.refresh();
  }

  return (
    <button onClick={handleClick} className="mt-6 rounded border px-4 py-2">
      Sign out
    </button>
  );
}
