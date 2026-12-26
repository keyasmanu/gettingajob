"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { SupabaseConfigError } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

export type AuthState = {
  error?: string;
  notice?: string;
};

const MIN_PASSWORD_LENGTH = 8;

const SETUP_ERROR =
  "The site is not set up yet. The owner must fix the Supabase URL in the server settings.";
const LOGIN_ERROR = "Email or password is wrong.";
const SIGNUP_ERROR = "Could not create the account. Try again.";

type Credentials = { email: string; password: string };

function readCredentials(
  formData: FormData,
): { error: string } | Credentials {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!email.includes("@") || email.length < 5) {
    return { error: "Enter a valid email address." };
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    return { error: `Use at least ${MIN_PASSWORD_LENGTH} characters for the password.` };
  }
  return { email, password };
}

/** Turns a thrown error into a friendly message and keeps the details in the server log. */
function failureMessage(error: unknown, fallback: string): string {
  console.error("Auth request failed:", error);
  return error instanceof SupabaseConfigError ? SETUP_ERROR : fallback;
}

/** The public address of this site, used in the confirmation email link. */
async function readOrigin(): Promise<string> {
  const headerList = await headers();
  const origin = headerList.get("origin");
  if (origin) {
    return origin;
  }
  const host = headerList.get("host") ?? "localhost:3000";
  const protocol = headerList.get("x-forwarded-proto") ?? "http";
  return `${protocol}://${host}`;
}

export async function login(
  _state: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const credentials = readCredentials(formData);
  if ("error" in credentials) {
    return { error: credentials.error };
  }

  let authFailed = false;
  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.signInWithPassword(credentials);
    authFailed = error !== null;
  } catch (error) {
    return { error: failureMessage(error, "Could not log in. Try again.") };
  }

  if (authFailed) {
    return { error: LOGIN_ERROR };
  }

  redirect("/dashboard");
}

export async function signup(
  _state: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const credentials = readCredentials(formData);
  if ("error" in credentials) {
    return { error: credentials.error };
  }

  let signedIn = false;
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signUp({
      ...credentials,
      options: { emailRedirectTo: `${await readOrigin()}/auth/callback` },
    });
    if (error) {
      console.error("Sign up failed:", error);
      return { error: SIGNUP_ERROR };
    }
    signedIn = data.session !== null;
  } catch (error) {
    return { error: failureMessage(error, SIGNUP_ERROR) };
  }

  if (signedIn) {
    redirect("/dashboard");
  }

  return {
    notice: "Check your email to confirm the account, then log in.",
  };
}
