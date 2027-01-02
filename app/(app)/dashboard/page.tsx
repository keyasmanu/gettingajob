import type { Metadata } from "next";
import { Suspense } from "react";

import { requireUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Dashboard | Placement Tracker",
};

export default function DashboardPage() {
  return (
    <section>
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      <Suspense fallback={<p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">Loading your account…</p>}>
        <AccountSummary />
      </Suspense>
    </section>
  );
}

async function AccountSummary() {
  const user = await requireUser();

  return (
    <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
      Signed in as <span className="font-medium">{user.email}</span>.
    </p>
  );
}
