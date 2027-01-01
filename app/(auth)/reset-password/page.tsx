import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { createClient } from "@/lib/supabase/server";

import { ResetPasswordForm } from "./reset-password-form";

export const metadata: Metadata = {
  title: "Reset password | Placement Tracker",
};

export default function ResetPasswordPage() {
  return (
    <>
      <h1 className="text-xl font-semibold">Reset password</h1>
      <p className="mt-1 mb-6 text-sm text-zinc-600 dark:text-zinc-400">
        Choose a new password for your account.
      </p>
      <Suspense fallback={<p className="text-sm text-zinc-500">Loading…</p>}>
        <ResetPasswordContent />
      </Suspense>
    </>
  );
}

async function ResetPasswordContent() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    console.error(
      "Reset password page: no session, redirecting to forgot-password",
    );
    redirect("/forgot-password?error=expired");
  }

  return <ResetPasswordForm />;
}
