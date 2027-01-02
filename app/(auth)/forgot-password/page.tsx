import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { ForgotPasswordForm } from "./forgot-password-form";

export const metadata: Metadata = {
  title: "Forgot password | Placement Tracker",
};

type PageProps = {
  searchParams: Promise<{ error?: string }>;
};

export default function ForgotPasswordPage({ searchParams }: PageProps) {
  return (
    <>
      <h1 className="text-xl font-semibold">Forgot password</h1>
      <p className="mt-1 mb-6 text-sm text-zinc-600 dark:text-zinc-400">
        Enter your email and we will send a link to reset your password.
      </p>
      <Suspense fallback={<p className="text-sm text-zinc-500 dark:text-zinc-400">Loading…</p>}>
        <ForgotPasswordContent searchParams={searchParams} />
      </Suspense>
      <p className="mt-6 text-sm text-zinc-600 dark:text-zinc-400">
        Remembered your password?{" "}
        <Link href="/login" className="font-medium underline">
          Log in
        </Link>
      </p>
    </>
  );
}

async function ForgotPasswordContent({ searchParams }: PageProps) {
  const { error } = await searchParams;

  return (
    <>
      {error === "expired" ? (
        <p
          role="alert"
          className="mb-6 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200"
        >
          That reset link is expired or invalid. Enter your email to get a new
          link.
        </p>
      ) : null}
      <ForgotPasswordForm />
    </>
  );
}
