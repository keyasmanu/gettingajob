"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState } from "react";

import { createClient } from "@/lib/supabase/browser";

import { resetPassword } from "../actions";
import { authButtonClass, authFieldClass } from "../field-styles";

/**
 * Starts the session from the recovery link, then shows the form only when a
 * valid session exists. Recovery links can put the tokens after "#", which the
 * server never sees.
 */
export function ResetPasswordGate() {
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;

    async function openSession() {
      const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
      const accessToken = hash.get("access_token");
      const refreshToken = hash.get("refresh_token");
      if (accessToken || refreshToken) {
        window.history.replaceState(
          null,
          "",
          `${window.location.pathname}${window.location.search}`,
        );
      }

      const supabase = createClient();
      if (accessToken && refreshToken) {
        const { error } = await supabase.auth.setSession({
          access_token: accessToken,
          refresh_token: refreshToken,
        });
        if (error) {
          console.error("Reset password link: could not start a session", {
            name: error.name,
            code: error.code,
            status: error.status,
          });
        }
      }

      const { data } = await supabase.auth.getUser();
      if (!active) {
        return;
      }
      if (data.user) {
        setReady(true);
      } else {
        router.replace("/forgot-password?error=expired");
      }
    }

    openSession().catch(() => {
      console.error("Reset password link: session check failed");
      if (active) {
        router.replace("/forgot-password?error=expired");
      }
    });

    return () => {
      active = false;
    };
  }, [router]);

  if (!ready) {
    return (
      <p className="text-sm text-zinc-500 dark:text-zinc-400">Checking your reset link…</p>
    );
  }

  return <ResetPasswordForm />;
}

function ResetPasswordForm() {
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
        <p id="password-hint" className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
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
