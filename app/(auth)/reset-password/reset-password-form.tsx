"use client";

import { useActionState } from "react";

import { resetPassword, type ResetPasswordField } from "../actions";

const fieldClass =
  "mt-1 min-h-11 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-base text-zinc-900 outline-none focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/20 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:focus:border-zinc-100 dark:focus:ring-zinc-100/30";

function FieldError({
  field,
  message,
}: {
  field: ResetPasswordField;
  message?: string;
}) {
  if (!message) {
    return null;
  }
  return (
    <p
      id={`reset-${field}-error`}
      className="mt-1 text-sm text-red-600 dark:text-red-400"
    >
      {message}
    </p>
  );
}

export function ResetPasswordForm() {
  const [state, formAction, isPending] = useActionState(resetPassword, {});
  const errors = state.fieldErrors ?? {};

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <div>
        <label htmlFor="password" className="text-sm font-medium">
          New password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          aria-invalid={errors.password ? true : undefined}
          aria-describedby={
            errors.password ? "reset-password-error" : "password-hint"
          }
          className={fieldClass}
        />
        <p id="password-hint" className="mt-1 text-xs text-zinc-500">
          At least 8 characters.
        </p>
        <FieldError field="password" message={errors.password} />
      </div>
      <div>
        <label htmlFor="confirm_password" className="text-sm font-medium">
          Confirm new password
        </label>
        <input
          id="confirm_password"
          name="confirm_password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          aria-invalid={errors.confirm_password ? true : undefined}
          aria-describedby={
            errors.confirm_password ? "reset-confirm_password-error" : undefined
          }
          className={fieldClass}
        />
        <FieldError
          field="confirm_password"
          message={errors.confirm_password}
        />
      </div>

      {state.error ? (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {state.error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={isPending}
        className="min-h-11 rounded-lg bg-zinc-900 px-4 py-2 text-sm font-semibold text-white outline-none hover:bg-zinc-700 focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2 disabled:opacity-60 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-300"
      >
        {isPending ? "Saving…" : "Save new password"}
      </button>
    </form>
  );
}
