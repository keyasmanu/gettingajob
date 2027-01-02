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
        <div className="mx-auto flex w-full max-w-4xl flex-wrap items-center justify-between gap-x-4 px-4 py-2">
          <Link
            href="/dashboard"
            className="inline-flex min-h-11 items-center rounded text-sm font-semibold outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 dark:focus-visible:ring-zinc-100"
          >
            Placement Tracker
          </Link>
          {/* On phones the links take their own row below the title. */}
          <nav
            aria-label="Main"
            className="order-last flex w-full items-center gap-3 text-sm sm:order-none sm:mr-auto sm:w-auto"
          >
            <Link
              href="/dashboard"
              className="inline-flex min-h-11 items-center rounded px-1 text-zinc-600 outline-none hover:text-zinc-900 focus-visible:ring-2 focus-visible:ring-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 dark:focus-visible:ring-zinc-100"
            >
              Dashboard
            </Link>
            <Link
              href="/applications"
              className="inline-flex min-h-11 items-center rounded px-1 text-zinc-600 outline-none hover:text-zinc-900 focus-visible:ring-2 focus-visible:ring-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 dark:focus-visible:ring-zinc-100"
            >
              Applications
            </Link>
            <Link
              href="/upcoming"
              className="inline-flex min-h-11 items-center rounded px-1 text-zinc-600 outline-none hover:text-zinc-900 focus-visible:ring-2 focus-visible:ring-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 dark:focus-visible:ring-zinc-100"
            >
              Upcoming
            </Link>
          </nav>
          <form action={logout}>
            <button
              type="submit"
              className="min-h-11 rounded-lg border border-zinc-300 px-3 py-1.5 text-sm font-medium outline-none hover:bg-zinc-100 focus-visible:ring-2 focus-visible:ring-zinc-900 dark:border-zinc-700 dark:hover:bg-zinc-900 dark:focus-visible:ring-zinc-100"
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
