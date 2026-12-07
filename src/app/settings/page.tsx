// The /settings page: private. Shows who you're signed in as and the
// "Delete my account" option. Same pattern as the dashboard: a static shell
// that loads instantly, and the session-dependent part inside <Suspense>.
import type { Metadata } from "next";
import { Suspense } from "react";
import { requireUser } from "@/lib/session";
import { PageHeading, Skeleton } from "@/components/page-heading";
import { card } from "@/components/ui";
import { DeleteAccount } from "./delete-account";

export const metadata: Metadata = {
  title: "Settings · JobFit",
};

export default function SettingsPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6">
      <PageHeading eyebrow="Settings" title="Your account" />
      <Suspense fallback={<SettingsSkeleton />}>
        <SettingsContent />
      </Suspense>
    </main>
  );
}

async function SettingsContent() {
  // Logged-out visitors are sent to /sign-in before anything is shown.
  const user = await requireUser();

  return (
    <div className="mt-10 space-y-6">
      <section className={`${card} p-6 sm:p-8`}>
        <h2 className="font-display text-xl font-bold">Signed in as</h2>
        {/* <dl> = a "description list": pairs of a term (dt) and its value (dd). */}
        <dl className="mt-4 grid gap-3 sm:grid-cols-[8rem_1fr]">
          <dt className="text-sm text-muted">Name</dt>
          <dd className="font-medium">{user.name}</dd>
          <dt className="text-sm text-muted">Email</dt>
          {/* break-all lets a long email wrap on a narrow phone screen. */}
          <dd className="font-medium break-all">{user.email}</dd>
        </dl>
      </section>

      {/* The danger zone: a red border marks it as different from the rest. */}
      <section className={`${card} border border-bad/40 p-6 sm:p-8`}>
        <h2 className="font-display text-xl font-bold text-bad">Delete my account</h2>
        <p className="mt-2 text-muted">
          This deletes your account, all your CVs and all your matches straight away. It can&apos;t be
          undone.
        </p>
        <DeleteAccount />
      </section>
    </div>
  );
}

function SettingsSkeleton() {
  return (
    <div className="mt-10 space-y-6">
      <Skeleton className="h-36" />
      <Skeleton className="h-52" />
    </div>
  );
}
