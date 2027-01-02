"use client";

import Link from "next/link";
import { useActionState } from "react";

import { STATUS_LABELS } from "@/lib/application-status";
import {
  APPLICATION_STATUSES,
  type ActionState,
  type ApplicationField,
  type ApplicationFormValues,
} from "@/types/application";

type ApplicationFormProps = {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  initial: ApplicationFormValues;
  submitLabel: string;
  applicationId?: string;
};

const labelClass = "text-sm font-medium";
const fieldClass =
  "mt-1 min-h-11 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-base text-zinc-900 outline-none focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/20 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:focus:border-zinc-100 dark:focus:ring-zinc-100/30";

function FieldError({
  field,
  message,
}: {
  field: ApplicationField;
  message?: string;
}) {
  if (!message) {
    return null;
  }
  return (
    <p id={`${field}-error`} className="mt-1 text-sm text-red-600 dark:text-red-400">
      {message}
    </p>
  );
}

export function ApplicationForm({
  action,
  initial,
  submitLabel,
  applicationId,
}: ApplicationFormProps) {
  const [state, formAction, isPending] = useActionState(action, {});
  const errors = state.fieldErrors ?? {};
  const values = state.values ?? initial;

  const describedBy = (field: ApplicationField) =>
    errors[field] ? `${field}-error` : undefined;

  return (
    <form action={formAction} className="mt-6 flex flex-col gap-5">
      {applicationId ? (
        <input type="hidden" name="id" value={applicationId} />
      ) : null}

      <div>
        <label htmlFor="company" className={labelClass}>
          Company
        </label>
        <input
          id="company"
          name="company"
          type="text"
          required
          maxLength={150}
          autoComplete="organization"
          defaultValue={values.company}
          aria-invalid={errors.company ? true : undefined}
          aria-describedby={describedBy("company")}
          className={fieldClass}
        />
        <FieldError field="company" message={errors.company} />
      </div>

      <div>
        <label htmlFor="role" className={labelClass}>
          Role
        </label>
        <input
          id="role"
          name="role"
          type="text"
          required
          maxLength={150}
          autoComplete="off"
          defaultValue={values.role}
          aria-invalid={errors.role ? true : undefined}
          aria-describedby={describedBy("role")}
          className={fieldClass}
        />
        <FieldError field="role" message={errors.role} />
      </div>

      <div>
        <label htmlFor="job_url" className={labelClass}>
          Job URL <span className="font-normal text-zinc-500 dark:text-zinc-400">(optional)</span>
        </label>
        <input
          id="job_url"
          name="job_url"
          type="url"
          inputMode="url"
          maxLength={2000}
          placeholder="https://"
          defaultValue={values.jobUrl}
          aria-invalid={errors.job_url ? true : undefined}
          aria-describedby={describedBy("job_url")}
          className={fieldClass}
        />
        <FieldError field="job_url" message={errors.job_url} />
      </div>

      <div>
        <label htmlFor="status" className={labelClass}>
          Status
        </label>
        <select
          id="status"
          name="status"
          defaultValue={values.status}
          aria-invalid={errors.status ? true : undefined}
          aria-describedby={describedBy("status")}
          className={fieldClass}
        >
          {APPLICATION_STATUSES.map((status) => (
            <option key={status} value={status}>
              {STATUS_LABELS[status]}
            </option>
          ))}
        </select>
        <FieldError field="status" message={errors.status} />
      </div>

      <div>
        <label htmlFor="applied_on" className={labelClass}>
          Applied date <span className="font-normal text-zinc-500 dark:text-zinc-400">(optional)</span>
        </label>
        <input
          id="applied_on"
          name="applied_on"
          type="date"
          defaultValue={values.appliedOn}
          aria-invalid={errors.applied_on ? true : undefined}
          aria-describedby={describedBy("applied_on")}
          className={fieldClass}
        />
        <FieldError field="applied_on" message={errors.applied_on} />
      </div>

      <div>
        <label htmlFor="deadline_local" className={labelClass}>
          Deadline <span className="font-normal text-zinc-500 dark:text-zinc-400">(optional)</span>
        </label>
        <input
          id="deadline_local"
          name="deadline_local"
          type="datetime-local"
          step={60}
          defaultValue={values.deadlineLocal}
          aria-invalid={errors.deadline_local ? true : undefined}
          aria-describedby={
            errors.deadline_local
              ? "deadline_local-error"
              : "deadline_local-hint"
          }
          className={fieldClass}
        />
        <p id="deadline_local-hint" className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
          Your local time in your profile timezone.
        </p>
        <FieldError field="deadline_local" message={errors.deadline_local} />
      </div>

      <div>
        <label htmlFor="notes" className={labelClass}>
          Notes <span className="font-normal text-zinc-500 dark:text-zinc-400">(optional)</span>
        </label>
        <textarea
          id="notes"
          name="notes"
          rows={4}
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
        <Link
          href="/applications"
          className="inline-flex min-h-11 items-center justify-center rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium outline-none hover:bg-zinc-100 focus-visible:ring-2 focus-visible:ring-zinc-900 dark:border-zinc-700 dark:hover:bg-zinc-900 dark:focus-visible:ring-zinc-100"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
