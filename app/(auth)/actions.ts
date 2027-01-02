"use server";

import type { SupabaseClient } from "@supabase/supabase-js";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";

import { emailSchema, passwordSchema } from "@/lib/auth-rules";
import { getDemoCredentials, isDemoEmail } from "@/lib/demo";
import { SupabaseConfigError } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

export type AuthState = {
  error?: string;
  notice?: string;
  values?: { email: string };
};

export type ResetPasswordState = {
  error?: string;
  fieldErrors?: { password?: string; confirm_password?: string };
};

const SETUP_ERROR =
  "The site is not set up yet. The owner must fix the Supabase URL in the server settings.";
const LOGIN_ERROR = "Email or password is wrong.";
const UNCONFIRMED_ERROR =
  "Confirm your email first. Open the link we sent you, then log in.";
const EMAIL_LIMIT_ERROR =
  "Too many emails were sent from this site. Try again in about an hour.";
const SIGNUP_ERROR = "Could not create the account. Try again.";
const RESET_NOTICE =
  "If an account exists for that email, we've sent a reset link";
const DEMO_ERROR = "The demo is not available right now. Try again later.";
const DEMO_PASSWORD_ERROR =
  "The demo account is shared, so its password cannot be changed.";
const UPDATE_FAILED = "Could not update the password. Please try again.";

const credentialsSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
});

function readEmail(formData: FormData): string {
  return String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
}

/** Turns a thrown error into a friendly message and keeps the details in the server log. */
function failureMessage(error: unknown, fallback: string): string {
  console.error("Auth request failed:", error);
  return error instanceof SupabaseConfigError ? SETUP_ERROR : fallback;
}

/** The public address of this site, used in email links. */
async function readOrigin(): Promise<string> {
  const headerList = await headers();
  const forwardedHost = headerList
    .get("x-forwarded-host")
    ?.split(",")[0]
    ?.trim();
  const forwardedProto = headerList
    .get("x-forwarded-proto")
    ?.split(",")[0]
    ?.trim();
  if (forwardedHost) {
    return `${forwardedProto || "https"}://${forwardedHost}`;
  }
  const origin = headerList.get("origin");
  if (origin) {
    return origin;
  }
  const host = headerList.get("host") ?? "localhost:3000";
  return `http://${host}`;
}

export async function login(
  _state: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const email = readEmail(formData);
  const values = { email };
  const parsed = credentialsSchema.safeParse({
    email,
    password: String(formData.get("password") ?? ""),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message, values };
  }

  let authError: string | null = null;
  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.signInWithPassword(parsed.data);
    if (error) {
      console.error("Log in failed:", error.code);
      authError =
        error.code === "email_not_confirmed" ? UNCONFIRMED_ERROR : LOGIN_ERROR;
    }
  } catch (error) {
    return { error: failureMessage(error, "Could not log in. Try again."), values };
  }

  if (authError) {
    return { error: authError, values };
  }

  redirect("/dashboard");
}

/** Opens the shared demo account. The password never leaves the server. */
export async function demoLogin(): Promise<AuthState> {
  const credentials = getDemoCredentials();
  if (!credentials) {
    return { error: DEMO_ERROR };
  }

  try {
    const supabase = await createClient();
    // Keeps a visitor who is already logged in on their own account.
    const { data } = await supabase.auth.getUser();
    if (!data.user) {
      const { error } = await supabase.auth.signInWithPassword(credentials);
      if (error) {
        console.error("Demo login failed:", error.message);
        return { error: DEMO_ERROR };
      }
    }
  } catch (error) {
    return { error: failureMessage(error, DEMO_ERROR) };
  }

  redirect("/dashboard");
}

export async function signup(
  _state: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const email = readEmail(formData);
  const values = { email };
  const parsed = credentialsSchema.safeParse({
    email,
    password: String(formData.get("password") ?? ""),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message, values };
  }

  let signedIn = false;
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signUp({
      ...parsed.data,
      options: { emailRedirectTo: `${await readOrigin()}/auth/callback` },
    });
    if (error) {
      console.error("Sign up failed:", error);
      return {
        error:
          error.code === "over_email_send_rate_limit"
            ? EMAIL_LIMIT_ERROR
            : SIGNUP_ERROR,
        values,
      };
    }
    signedIn = data.session !== null;
  } catch (error) {
    return { error: failureMessage(error, SIGNUP_ERROR), values };
  }

  if (signedIn) {
    redirect("/dashboard");
  }

  return {
    // Supabase hides whether the email is taken, so cover both cases.
    notice:
      "Check your email to confirm the account, then log in. No email? You may already have an account, so try logging in or resetting your password.",
    values,
  };
}

export async function requestPasswordReset(
  _state: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const email = readEmail(formData);
  const values = { email };
  const parsed = emailSchema.safeParse(email);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message, values };
  }
  if (isDemoEmail(parsed.data)) {
    return { notice: RESET_NOTICE, values };
  }

  try {
    const supabase = await createClient();
    const origin = await readOrigin();
    const { error } = await supabase.auth.resetPasswordForEmail(parsed.data, {
      redirectTo: `${origin}/auth/callback?next=/reset-password`,
    });
    if (error) {
      console.error("Password reset request failed:", error.message);
    }
  } catch (error) {
    if (error instanceof SupabaseConfigError) {
      return { error: SETUP_ERROR, values };
    }
    console.error("Password reset request failed:", error);
  }

  return { notice: RESET_NOTICE, values };
}

export async function resetPassword(
  _state: ResetPasswordState,
  formData: FormData,
): Promise<ResetPasswordState> {
  const password = String(formData.get("password") ?? "");
  const confirmPassword = String(formData.get("confirm_password") ?? "");

  let supabase: SupabaseClient;
  let hasSession = false;
  let isDemo = false;
  try {
    supabase = await createClient();
    const { data, error } = await supabase.auth.getUser();
    hasSession = !error && data.user !== null;
    isDemo = isDemoEmail(data.user?.email);
  } catch (error) {
    if (error instanceof SupabaseConfigError) {
      return { error: SETUP_ERROR };
    }
    console.error("Check reset session failed:", error);
    return { error: UPDATE_FAILED };
  }

  if (!hasSession) {
    console.error(
      "Reset password action: no session, redirecting to forgot-password",
    );
    redirect("/forgot-password?error=expired");
  }

  if (isDemo) {
    return { error: DEMO_PASSWORD_ERROR };
  }

  const parsed = passwordSchema.safeParse(password);
  if (!parsed.success) {
    return { fieldErrors: { password: parsed.error.issues[0].message } };
  }
  if (password !== confirmPassword) {
    return { fieldErrors: { confirm_password: "Passwords do not match." } };
  }

  let updated = false;
  try {
    const { error } = await supabase.auth.updateUser({ password: parsed.data });
    if (error) {
      console.error("Password update failed:", error.message);
    } else {
      updated = true;
    }
  } catch (error) {
    console.error("Password update failed:", error);
  }

  if (!updated) {
    return { error: UPDATE_FAILED };
  }

  redirect("/applications?notice=password-updated");
}
