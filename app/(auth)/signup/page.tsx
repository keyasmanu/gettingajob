import type { Metadata } from "next";
import Link from "next/link";

import { signup } from "../actions";
import { AuthForm } from "../auth-form";

export const metadata: Metadata = {
  title: "Sign up | Placement Tracker",
};

export default function SignupPage() {
  return (
    <>
      <h1 className="text-xl font-semibold">Create an account</h1>
      <p className="mt-1 mb-6 text-sm text-zinc-600 dark:text-zinc-400">
        Free. One account keeps all your applications in one place.
      </p>
      <AuthForm action={signup} submitLabel="Sign up" passwordAutoComplete="new-password" />
      <p className="mt-6 text-sm text-zinc-600 dark:text-zinc-400">
        Already have an account?{" "}
        <Link href="/login" className="font-medium underline">
          Log in
        </Link>
      </p>
    </>
  );
}
