"use client";

import { useActionState } from "react";

import { STATUS_LABELS } from "@/lib/application-status";
import {
  APPLICATION_STATUSES,
  type ActionState,
  type ApplicationStatus,
} from "@/types/application";

type StatusSelectProps = {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  applicationId: string;
  company: string;
  status: ApplicationStatus;
};

/** A select that saves the new status as soon as the user picks it. */
export function StatusSelect({
  action,
  applicationId,
  company,
  status,
}: StatusSelectProps) {
  const [state, formAction, isPending] = useActionState(action, {});

  return (
    <form action={formAction}>
      <input type="hidden" name="id" value={applicationId} />
      <select
        name="status"
        aria-label={`Status for ${company}`}
        defaultValue={status}
        disabled={isPending}
        onChange={(event) => {
          if (event.currentTarget.value !== status) {
            event.currentTarget.form?.requestSubmit();
          }
        }}
        className="min-h-11 w-full rounded-lg border border-zinc-300 bg-white px-2 py-2 text-sm text-zinc-900 outline-none focus-visible:border-zinc-900 focus-visible:ring-2 focus-visible:ring-zinc-900/20 disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:focus-visible:border-zinc-100 dark:focus-visible:ring-zinc-100/30"
      >
        {APPLICATION_STATUSES.map((option) => (
          <option key={option} value={option}>
            {STATUS_LABELS[option]}
          </option>
        ))}
      </select>
      {state.error ? (
        <p role="alert" className="mt-1 text-xs text-red-600 dark:text-red-400">
          {state.error}
        </p>
      ) : null}
    </form>
  );
}
