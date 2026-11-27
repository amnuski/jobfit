import { Suspense } from "react";
import { requireUser } from "@/lib/session";
import { SignOutButton } from "./sign-out-button"

export default function DashboardPage() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-24">
      <h1 className="text-3xl font-bold">Dashboard</h1>
      <Suspense fallback={<p className="mt-4">Loading…</p>}>
        <Welcome />
      </Suspense>
    </main>
  );
}

async function Welcome() {
  const user = await requireUser();

  return (
    <>
    <p className="mt-4">
      Signed in as <strong>{user.name}</strong> ({user.email})
    </p>
    <SignOutButton/>
    </>
  );
}