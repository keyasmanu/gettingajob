import type { EmailOtpType } from "@supabase/supabase-js";
import { cookies } from "next/headers";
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
function safeNextPath(value: string | null): string | null {
  if (!value || !value.startsWith("/") || value.startsWith("//")) {
    return null;
  }
  if (/[\u0000-\u001f\u007f\\]/.test(value)) {
    return null;
  }
  return value;
}

/** Keeps only the safe error fields for the log: no codes, tokens or messages. */
function errorDetails(error: unknown): {
  name?: string;
  code?: string;
  status?: number;
} {
  if (!error || typeof error !== "object") {
    return {};
  }
  const { name, code, status } = error as {
    name?: unknown;
    code?: unknown;
    status?: unknown;
  };
  return {
    name: typeof name === "string" ? name : undefined,
    code: typeof code === "string" ? code : undefined,
    status: typeof status === "number" ? status : undefined,
  };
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
  let source: "code" | "token_hash" | "none" = "none";
  let verifyError: unknown = null;

  try {
    if (code) {
      source = "code";
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      verifyError = error;
    } else if (tokenHash && type && OTP_TYPES.has(type as EmailOtpType)) {
      source = "token_hash";
      const { error } = await supabase.auth.verifyOtp({
        type: type as EmailOtpType,
        token_hash: tokenHash,
      });
      verifyError = error;
    }
  } catch (caught) {
    verifyError = caught;
  }

  const confirmed = source !== "none" && verifyError === null;
  // Recovery links can carry tokens after "#". That part never reaches the
  // server, so /reset-password reads it in the browser.
  const readFragment = !confirmed && source === "none" && isRecovery;

  if (!confirmed && !readFragment) {
    const step =
      source === "none"
        ? "no code or token_hash in the link"
        : `${source} exchange failed`;
    console.error(`Auth callback: ${step}`, {
      type,
      isRecovery,
      ...errorDetails(verifyError),
    });
  } else if (confirmed) {
    const cookieStore = await cookies();
    const hasSessionCookie = cookieStore
      .getAll()
      .some(
        ({ name, value }) =>
          /-auth-token(\.\d+)?$/.test(name) && value.length > 0,
      );
    if (!hasSessionCookie) {
      console.error(
        "Auth callback: session created but no session cookie was set",
      );
    }
  }

  let target: string;
  if (readFragment) {
    console.warn(
      "Auth callback: no query token; /reset-password will read the URL fragment",
    );
    target = "/reset-password";
  } else if (!confirmed) {
    target = isRecovery ? "/forgot-password?error=expired" : "/login?error=link";
  } else {
    const next = safeNextPath(rawNext);
    if (next) {
      target = next;
    } else if (isRecovery) {
      target = "/reset-password";
    } else {
      target = rawNext === null ? "/dashboard" : "/applications";
    }
  }

  return NextResponse.redirect(new URL(target, origin));
}
