"use client";

import { useActionState } from "react";

import { resetPassword } from "../actions";
import { authButtonClass, authFieldClass } from "../field-styles";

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
            errors.password
              ? "password-hint reset-password-error"
              : "password-hint"
          }
          className={authFieldClass}
        />
        <p id="password-hint" className="mt-1 text-xs text-zinc-500">
          At least 8 characters.
        </p>
        {errors.password ? (
          <p
            id="reset-password-error"
            className="mt-1 text-sm text-red-600 dark:text-red-400"
          >
            {errors.password}
          </p>
        ) : null}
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
          className={authFieldClass}
        />
        {errors.confirm_password ? (
          <p
            id="reset-confirm_password-error"
            className="mt-1 text-sm text-red-600 dark:text-red-400"
          >
            {errors.confirm_password}
          </p>
        ) : null}
      </div>

      {state.error ? (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {state.error}
        </p>
      ) : null}

      <button type="submit" disabled={isPending} className={authButtonClass}>
        {isPending ? "Saving…" : "Save new password"}
      </button>
    </form>
  );
}
