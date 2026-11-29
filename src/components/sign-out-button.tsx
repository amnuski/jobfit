// A small Client Component: only the interactive button runs in the browser,
// while the header around it stays a Server Component.
// It lives in src/components/ because the site header (on every page) uses it.
"use client";

import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

// Named export (not default): imports must use the real name, which makes
// searching and renaming easier. Only pages need `export default`.
// className is passed in by the header, so the button looks like its links.
export function SignOutButton({ className }: { className?: string }) {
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
    // type="button": not a form submit button, just a click action.
    <button type="button" onClick={handleClick} className={className}>
      Sign out
    </button>
  );
}
