"use client";

import { useActionState, useState } from "react";

import { deleteRound } from "./actions";

type DeleteRoundFormProps = {
  applicationId: string;
  roundId: string;
};

export function DeleteRoundForm({
  applicationId,
  roundId,
}: DeleteRoundFormProps) {
  const [state, formAction, isPending] = useActionState(deleteRound, {});
  const [confirming, setConfirming] = useState(false);

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="min-h-11 rounded-lg border border-red-300 px-4 py-2 text-sm font-medium text-red-700 outline-none hover:bg-red-50 focus-visible:ring-2 focus-visible:ring-red-600 dark:border-red-800 dark:text-red-300 dark:hover:bg-red-950"
      >
        Delete round
      </button>
    );
  }

  return (
    <form action={formAction} className="flex flex-col gap-3">
      <input type="hidden" name="application_id" value={applicationId} />
      <input type="hidden" name="id" value={roundId} />
      <p className="text-sm text-zinc-700 dark:text-zinc-300">
        Delete this round? This cannot be undone.
      </p>
      {state.error ? (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {state.error}
        </p>
      ) : null}
      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          type="submit"
          disabled={isPending}
          className="min-h-11 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white outline-none hover:bg-red-700 focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2 disabled:opacity-60 dark:focus-visible:ring-offset-zinc-950"
        >
          {isPending ? "Deleting…" : "Yes, delete"}
        </button>
        <button
          type="button"
          onClick={() => setConfirming(false)}
          disabled={isPending}
          className="min-h-11 rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium outline-none hover:bg-zinc-100 focus-visible:ring-2 focus-visible:ring-zinc-900 disabled:opacity-60 dark:border-zinc-700 dark:hover:bg-zinc-900 dark:focus-visible:ring-zinc-100"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
