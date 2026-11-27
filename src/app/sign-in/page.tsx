// The /sign-in page. A Client Component, because the form reacts to typing
// and clicks in the browser. "use client" must be the very first line.
"use client";

// `type SubmitEvent` is a type-only import: removed from the JavaScript.
// (React's old `FormEvent` type is deprecated in @types/react 19.3.)
import { useState, type SubmitEvent } from "react";
// next/navigation is the App Router's version (next/router is the old Pages Router).
import { useRouter } from "next/navigation";
// The browser-safe auth client. Never import "@/lib/auth" here.
import { authClient } from "@/lib/auth-client";

export default function SignInPage() {
  const router = useRouter();

  // The generic <string | null> is needed: starting from null alone,
  // TypeScript would decide the state can only ever be null.
  const [error, setError] = useState<string | null>(null);
  // No generic needed: TypeScript infers boolean from `false`.
  const [isPending, setIsPending] = useState(false);

  // <HTMLFormElement> tells TypeScript the event comes from a form, so
  // event.currentTarget can be passed to new FormData(...).
  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault(); // stop the browser reloading the page itself
    setError(null);
    setIsPending(true);

    // Reads each input by its `name` attribute.
    const formData = new FormData(event.currentTarget);

    // POSTs to /api/auth/sign-in/email. Better Auth doesn't throw on failure;
    // it returns { data, error }. `error: signInError` renames while
    // destructuring, because `error` is already our state variable.
    const { error: signInError } = await authClient.signIn.email({
      // formData.get returns FormDataEntryValue | null, so convert to string.
      email: String(formData.get("email")),
      password: String(formData.get("password")),
    });

    setIsPending(false);
    if (signInError) {
      // `??` = use the fallback only if the left side is null or undefined.
      // The server says "Invalid email or password" for a wrong email OR
      // password, so attackers can't find out which emails have accounts.
      setError(signInError.message ?? "Sign-in failed. Please try again.");
      return;
    }
    router.push("/dashboard");
  }

  return (
    <main className="mx-auto max-w-sm px-6 py-24">
      <h1 className="text-3xl font-bold">Sign in</h1>

      <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-4">
        <label className="flex flex-col gap-1">
          Email
          <input name="email" type="email" required autoComplete="email" className="rounded border px-3 py-2" />
        </label>

        <label className="flex flex-col gap-1">
          Password
          {/* current-password tells password managers to fill in a saved password */}
          <input name="password" type="password" required autoComplete="current-password" className="rounded border px-3 py-2" />
        </label>

        {/* Only rendered when there is an error. role="alert" makes screen
            readers announce it (accessibility). */}
        {error && <p role="alert" className="text-red-600">{error}</p>}

        {/* disabled while pending, so the request can't be sent twice */}
        <button type="submit" disabled={isPending} className="rounded bg-black px-4 py-2 text-white disabled:opacity-50">
          {isPending ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </main>
  );
}
