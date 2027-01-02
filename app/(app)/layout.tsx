import Link from "next/link";
import { Suspense } from "react";

import { logout } from "./actions";
import { DemoBanner } from "./demo-banner";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-1 flex-col">
      <header className="border-b border-zinc-200 dark:border-zinc-800">
        <div className="mx-auto flex w-full max-w-4xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3">
          <div className="flex items-center gap-4">
            <Link href="/dashboard" className="text-sm font-semibold">
              Placement Tracker
            </Link>
            <nav aria-label="Main" className="flex items-center gap-3 text-sm">
              <Link
                href="/dashboard"
                className="rounded px-1 py-0.5 text-zinc-600 outline-none hover:text-zinc-900 focus-visible:ring-2 focus-visible:ring-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
              >
                Dashboard
              </Link>
              <Link
                href="/applications"
                className="rounded px-1 py-0.5 text-zinc-600 outline-none hover:text-zinc-900 focus-visible:ring-2 focus-visible:ring-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
              >
                Applications
              </Link>
              <Link
                href="/upcoming"
                className="rounded px-1 py-0.5 text-zinc-600 outline-none hover:text-zinc-900 focus-visible:ring-2 focus-visible:ring-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
              >
                Upcoming
              </Link>
            </nav>
          </div>
          <form action={logout}>
            <button
              type="submit"
              className="rounded-lg border border-zinc-300 px-3 py-1.5 text-sm font-medium outline-none hover:bg-zinc-100 focus-visible:ring-2 focus-visible:ring-zinc-900 dark:border-zinc-700 dark:hover:bg-zinc-900"
            >
              Log out
            </button>
          </form>
        </div>
      </header>
      <Suspense fallback={null}>
        <DemoBanner />
      </Suspense>
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8">
        {children}
      </main>
    </div>
  );
}
