// The /sign-in page. A Client Component, because the form reacts to typing
// and clicks in the browser. "use client" must be the very first line.
"use client";

// `type SubmitEvent` is a type-only import: removed from the JavaScript.
// (React's old `FormEvent` type is deprecated in @types/react 19.3.)
import { useState, type SubmitEvent } from "react";
import Image from "next/image";
import Link from "next/link";
// next/navigation is the App Router's version (next/router is the old Pages Router).
import { useRouter } from "next/navigation";
// The browser-safe auth client. Never import "@/lib/auth" here.
import { authClient } from "@/lib/auth-client";
// ui.ts holds plain class strings, so a Client Component can use it too.
import { button, card, field } from "@/components/ui";

export default function SignInPage() {
  const router = useRouter();

  // The generic <string | null> is needed: starting from null alone,
  // TypeScript would decide the state can only ever be null.
  const [error, setError] = useState<string | null>(null);
  // No generic needed: TypeScript infers boolean from `false`.
  const [isPending, setIsPending] = useState(false);
  // Show the password as plain text while this is true.
  const [showPassword, setShowPassword] = useState(false);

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
    // flex-1 + items-center: the card sits in the middle of the free space.
    <main className="flex flex-1 items-center justify-center px-4 py-12">
      <div className={`rise w-full max-w-md ${card} p-8`}>
        <div className="flex flex-col items-center text-center">
          <Image src="/icon.svg" alt="" width={48} height={48} className="rounded-xl shadow-card" />
          <h1 className="mt-5 font-display text-3xl font-extrabold tracking-tight">Welcome back</h1>
          <p className="mt-1 text-muted">Sign in to compare your CV with any job.</p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-4">
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Email
            <input
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="you@example.com"
              className={field}
            />
          </label>

          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Password
            {/* relative: lets the Show button sit inside the field's right edge. */}
            <span className="relative">
              {/* current-password tells password managers to fill in a saved password */}
              <input
                name="password"
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                className={`${field} pr-16`}
              />
              <button
                type="button" // not a submit button: it only toggles visibility
                onClick={() => setShowPassword(!showPassword)}
                // h-10 = 40 px tall: comfortable to tap, still inside the field.
                className="absolute inset-y-0 right-1.5 my-auto h-10 rounded-lg px-2.5 text-xs font-semibold text-muted hover:bg-sunken hover:text-ink"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </span>
          </label>

          {/* Only rendered when there is an error. role="alert" makes screen
              readers announce it (accessibility). */}
          {error && (
            <p role="alert" className="rounded-xl bg-bad-soft px-3 py-2 text-sm text-bad">
              {error}
            </p>
          )}

          {/* disabled while pending, so the request can't be sent twice */}
          <button type="submit" disabled={isPending} className={`${button.primary} mt-2 w-full py-3`}>
            {isPending ? "Signing in…" : "Sign in"}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-muted">
          By signing in, you agree to how JobFit handles your data, explained in the{" "}
          <Link href="/privacy" className="font-semibold text-accent hover:underline">
            privacy notice
          </Link>
          .
        </p>

        <p className="mt-3 text-center text-sm text-muted">
          New here?{" "}
          <Link href="/sample" className="font-semibold text-accent hover:underline">
            Try a sample match
          </Link>
        </p>
      </div>
    </main>
  );
}
