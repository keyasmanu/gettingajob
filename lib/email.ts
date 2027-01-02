import "server-only";

import { formatInTimeZone } from "@/lib/timezone";
import { upcomingItemLabel } from "@/lib/upcoming";
import type { UpcomingItem } from "@/types/upcoming";

const RESEND_URL = "https://api.resend.com/emails";
const SEND_TIMEOUT_MS = 10_000;

/** Resend's shared test sender. It can only reach the account owner's email. */
const DEFAULT_FROM = "Placement Tracker <onboarding@resend.dev>";

export type SendDigestFailure =
  | "no_items"
  | "not_configured"
  | "recipient_not_allowed"
  | "send_failed";

export type SendDigestResult =
  | { ok: true }
  | { ok: false; reason: SendDigestFailure };

const HTML_ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => HTML_ESCAPES[char]);
}

function buildDigest(items: UpcomingItem[], timeZone: string) {
  const count = items.length === 1 ? "1 item" : `${items.length} items`;
  const intro = `You have ${count} coming up:`;
  const footer = `Times are shown in ${timeZone}.`;
  const lines = items.map((item) => ({
    title: `${item.company} - ${item.role}`,
    detail: `${upcomingItemLabel(item)}: ${formatInTimeZone(item.at, timeZone)}`,
  }));

  const text = [
    intro,
    ...lines.map(({ title, detail }) => `- ${title}\n  ${detail}`),
    footer,
  ].join("\n\n");

  const listItems = lines
    .map(
      ({ title, detail }) =>
        `<li style="margin-bottom:12px"><strong>${escapeHtml(title)}</strong><br>${escapeHtml(detail)}</li>`,
    )
    .join("");
  const html = `<div style="font-family:sans-serif;line-height:1.5"><p>${intro}</p><ul>${listItems}</ul><p style="font-size:12px">${escapeHtml(footer)}</p></div>`;

  return { subject: `Placement Tracker: ${count} coming up`, text, html };
}

/** Reads Resend's error fields. The message can hold an email: never log it. */
async function readResendError(
  response: Response,
): Promise<{ name: string; message: string }> {
  const body = (await response.json().catch(() => null)) as {
    name?: unknown;
    message?: unknown;
  } | null;
  return {
    name: typeof body?.name === "string" ? body.name : "unknown",
    message: typeof body?.message === "string" ? body.message : "",
  };
}

/**
 * Without a verified domain, Resend answers 403 for every recipient except the
 * account owner. A bad key or an unverified sender domain is also a 403, so the
 * status alone is not enough.
 */
function isRecipientNotAllowed(
  status: number,
  error: { name: string; message: string },
): boolean {
  return (
    status === 403 &&
    error.name === "validation_error" &&
    !/is not verified/i.test(error.message)
  );
}

/** Sends one digest email. Never throws: failures come back as a reason. */
export async function sendDigest(
  to: string,
  items: UpcomingItem[],
  timeZone: string,
): Promise<SendDigestResult> {
  if (items.length === 0) {
    return { ok: false, reason: "no_items" };
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("Send digest failed: RESEND_API_KEY is not set");
    return { ok: false, reason: "not_configured" };
  }

  try {
    const response = await fetch(RESEND_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM || DEFAULT_FROM,
        to: [to],
        ...buildDigest(items, timeZone),
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(SEND_TIMEOUT_MS),
    });

    if (response.ok) {
      return { ok: true };
    }

    const error = await readResendError(response);
    console.error("Send digest failed:", {
      status: response.status,
      name: error.name,
    });
    return {
      ok: false,
      reason: isRecipientNotAllowed(response.status, error)
        ? "recipient_not_allowed"
        : "send_failed",
    };
  } catch (error) {
    console.error("Send digest failed:", {
      name: error instanceof Error ? error.name : "unknown",
    });
    return { ok: false, reason: "send_failed" };
  }
}
