"use client";

import Link from "next/link";
import { useActionState } from "react";

import {
  ROUND_STATUSES,
  ROUND_STATUS_LABELS,
  ROUND_TYPES,
  ROUND_TYPE_LABELS,
  type RoundActionState,
  type RoundField,
  type RoundFormValues,
} from "@/types/round";

type RoundFormProps = {
  action: (
    state: RoundActionState,
    formData: FormData,
  ) => Promise<RoundActionState>;
  initial: RoundFormValues;
  submitLabel: string;
  applicationId: string;
  roundId?: string;
  cancelHref?: string;
};

const labelClass = "text-sm font-medium";
const fieldClass =
  "mt-1 min-h-11 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-base text-zinc-900 outline-none focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/20 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:focus:border-zinc-100 dark:focus:ring-zinc-100/30";

function FieldError({
  field,
  message,
}: {
  field: RoundField;
  message?: string;
}) {
  if (!message) {
    return null;
  }
  return (
    <p
      id={`round-${field}-error`}
      className="mt-1 text-sm text-red-600 dark:text-red-400"
    >
      {message}
    </p>
  );
}

export function RoundForm({
  action,
  initial,
  submitLabel,
  applicationId,
  roundId,
  cancelHref,
}: RoundFormProps) {
  const [state, formAction, isPending] = useActionState(action, {});
  const errors = state.fieldErrors ?? {};
  const values = state.values ?? initial;

  const describedBy = (field: RoundField) =>
    errors[field] ? `round-${field}-error` : undefined;

  return (
    <form action={formAction} className="mt-4 flex flex-col gap-5">
      <input type="hidden" name="application_id" value={applicationId} />
      {roundId ? <input type="hidden" name="id" value={roundId} /> : null}

      <div>
        <label htmlFor="round-type" className={labelClass}>
          Type
        </label>
        <select
          id="round-type"
          name="type"
          required
          defaultValue={values.type}
          aria-invalid={errors.type ? true : undefined}
          aria-describedby={describedBy("type")}
          className={fieldClass}
        >
          {ROUND_TYPES.map((type) => (
            <option key={type} value={type}>
              {ROUND_TYPE_LABELS[type]}
            </option>
          ))}
        </select>
        <FieldError field="type" message={errors.type} />
      </div>

      <div>
        <label htmlFor="round-scheduled_local" className={labelClass}>
          Scheduled date and time{" "}
          <span className="font-normal text-zinc-500 dark:text-zinc-400">(optional)</span>
        </label>
        <input
          id="round-scheduled_local"
          name="scheduled_local"
          type="datetime-local"
          step={60}
          defaultValue={values.scheduledLocal}
          aria-invalid={errors.scheduled_local ? true : undefined}
          aria-describedby={
            errors.scheduled_local
              ? "round-scheduled_local-error"
              : "round-scheduled_local-hint"
          }
          className={fieldClass}
        />
        <p id="round-scheduled_local-hint" className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
          Your local time in your profile timezone.
        </p>
        <FieldError
          field="scheduled_local"
          message={errors.scheduled_local}
        />
      </div>

      <div>
        <label htmlFor="round-status" className={labelClass}>
          Status
        </label>
        <select
          id="round-status"
          name="status"
          defaultValue={values.status}
          aria-invalid={errors.status ? true : undefined}
          aria-describedby={describedBy("status")}
          className={fieldClass}
        >
          {ROUND_STATUSES.map((status) => (
            <option key={status} value={status}>
              {ROUND_STATUS_LABELS[status]}
            </option>
          ))}
        </select>
        <FieldError field="status" message={errors.status} />
      </div>

      <div>
        <label htmlFor="round-notes" className={labelClass}>
          Notes <span className="font-normal text-zinc-500 dark:text-zinc-400">(optional)</span>
        </label>
        <textarea
          id="round-notes"
          name="notes"
          rows={3}
          maxLength={5000}
          defaultValue={values.notes}
          aria-invalid={errors.notes ? true : undefined}
          aria-describedby={describedBy("notes")}
          className={fieldClass}
        />
        <FieldError field="notes" message={errors.notes} />
      </div>

      {state.error ? (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {state.error}
        </p>
      ) : null}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <button
          type="submit"
          disabled={isPending}
          className="min-h-11 rounded-lg bg-zinc-900 px-4 py-2 text-sm font-semibold text-white outline-none hover:bg-zinc-700 focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2 disabled:opacity-60 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-300 dark:focus-visible:ring-zinc-100 dark:focus-visible:ring-offset-zinc-950"
        >
          {isPending ? "Saving…" : submitLabel}
        </button>
        {cancelHref ? (
          <Link
            href={cancelHref}
            className="inline-flex min-h-11 items-center justify-center rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium outline-none hover:bg-zinc-100 focus-visible:ring-2 focus-visible:ring-zinc-900 dark:border-zinc-700 dark:hover:bg-zinc-900 dark:focus-visible:ring-zinc-100"
          >
            Cancel
          </Link>
        ) : null}
      </div>
    </form>
  );
}
