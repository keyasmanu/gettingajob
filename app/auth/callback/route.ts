import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";

import { createClient } from "@/lib/supabase/server";

const OTP_TYPES = new Set<EmailOtpType>([
  "signup",
  "invite",
  "magiclink",
  "recovery",
  "email_change",
  "email",
]);

/** Accepts only internal paths that start with a single slash. */
function safeNextPath(value: string | null, origin: string): string | null {
  if (!value || !value.startsWith("/") || value.startsWith("//")) {
    return null;
  }
  if (/[\u0000-\u001f\u007f\\]/.test(value)) {
    return null;
  }
  try {
    return new URL(value, origin).origin === origin ? value : null;
  } catch {
    return null;
  }
}

/** Handles email links: confirms the account or starts a password reset session. */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type");
  const rawNext = searchParams.get("next");
  const isRecovery = type === "recovery" || rawNext === "/reset-password";

  const supabase = await createClient();
  let confirmed = false;

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    confirmed = !error;
  } else if (tokenHash && type && OTP_TYPES.has(type as EmailOtpType)) {
    const { error } = await supabase.auth.verifyOtp({
      type: type as EmailOtpType,
      token_hash: tokenHash,
    });
    confirmed = !error;
  }

  let target: string;
  if (!confirmed) {
    target = isRecovery ? "/forgot-password?error=expired" : "/login?error=link";
  } else if (rawNext !== null) {
    target = safeNextPath(rawNext, origin) ?? "/applications";
  } else {
    target = isRecovery ? "/reset-password" : "/dashboard";
  }

  return NextResponse.redirect(new URL(target, origin));
}
