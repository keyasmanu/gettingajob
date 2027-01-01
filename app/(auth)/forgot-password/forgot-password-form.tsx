"use client";

import { useActionState } from "react";

import { requestPasswordReset } from "../actions";
import { authButtonClass, authFieldClass } from "../field-styles";

export function ForgotPasswordForm() {
  const [state, formAction, isPending] = useActionState(
    requestPasswordReset,
    {},
  );

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <div>
        <label htmlFor="email" className="text-sm font-medium">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          defaultValue={state.values?.email ?? ""}
          className={authFieldClass}
        />
      </div>

      {state.error ? (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {state.error}
        </p>
      ) : null}
      {state.notice ? (
        <p role="status" className="text-sm text-green-700 dark:text-green-400">
          {state.notice}
        </p>
      ) : null}

      <button type="submit" disabled={isPending} className={authButtonClass}>
        {isPending ? "Please wait…" : "Send reset link"}
      </button>
    </form>
  );
}
