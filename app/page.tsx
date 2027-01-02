import Link from "next/link";

import { DemoButton } from "@/components/demo-button";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-4 py-16">
      <main className="w-full max-w-xl">
        <h1 className="text-3xl font-semibold tracking-tight">Placement Tracker</h1>
        <p className="mt-3 text-zinc-600 dark:text-zinc-400">
          Keep every application, deadline and interview round in one place, and
          get a daily email of what is coming up.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/signup"
            className="inline-flex min-h-11 items-center rounded-lg bg-zinc-900 px-4 py-2 text-sm font-semibold text-white outline-none hover:bg-zinc-700 focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-300 dark:focus-visible:ring-zinc-100 dark:focus-visible:ring-offset-zinc-950"
          >
            Create an account
          </Link>
          <Link
            href="/login"
            className="inline-flex min-h-11 items-center rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium outline-none hover:bg-zinc-100 focus-visible:ring-2 focus-visible:ring-zinc-900 dark:border-zinc-700 dark:hover:bg-zinc-900 dark:focus-visible:ring-zinc-100"
          >
            Log in
          </Link>
        </div>
        <DemoButton />
      </main>
    </div>
  );
}
