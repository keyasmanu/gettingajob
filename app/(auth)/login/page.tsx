import type { Metadata } from "next";
import Link from "next/link";

import { DemoButton } from "@/components/demo-button";

import { login } from "../actions";
import { AuthForm } from "../auth-form";

export const metadata: Metadata = {
  title: "Log in | Placement Tracker",
};

export default function LoginPage() {
  return (
    <>
      <h1 className="text-xl font-semibold">Log in</h1>
      <p className="mt-1 mb-6 text-sm text-zinc-600 dark:text-zinc-400">
        Track your applications and deadlines.
      </p>
      <AuthForm action={login} submitLabel="Log in" passwordAutoComplete="current-password" />
      <p className="mt-2 text-sm">
        <Link
          href="/forgot-password"
          className="inline-flex min-h-11 items-center font-medium underline"
        >
          Forgot password?
        </Link>
      </p>
      <DemoButton />
      <p className="mt-6 text-sm text-zinc-600 dark:text-zinc-400">
        No account yet?{" "}
        <Link href="/signup" className="font-medium underline">
          Sign up
        </Link>
      </p>
    </>
  );
}
