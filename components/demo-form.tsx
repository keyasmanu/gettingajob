"use client";

import { useActionState } from "react";

import { demoLogin } from "@/app/(auth)/actions";

export function DemoForm() {
  const [state, formAction, isPending] = useActionState(demoLogin, {});

  return (
    <form action={formAction} className="mt-6">
      <button
        type="submit"
        disabled={isPending}
        className="min-h-11 w-full rounded-lg border border-zinc-300 px-4 py-2 text-sm font-semibold outline-none hover:bg-zinc-100 focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2 disabled:opacity-60 dark:border-zinc-700 dark:hover:bg-zinc-900 dark:focus-visible:ring-zinc-100 dark:focus-visible:ring-offset-zinc-950"
      >
        {isPending ? "Opening the demo…" : "Try the demo"}
      </button>
      <p className="mt-2 text-xs text-zinc-600 dark:text-zinc-400">
        No signup needed. Uses a shared account with made-up data.
      </p>
      {state.error ? (
        <p role="alert" className="mt-2 text-sm text-red-600 dark:text-red-400">
          {state.error}
        </p>
      ) : null}
    </form>
  );
}
