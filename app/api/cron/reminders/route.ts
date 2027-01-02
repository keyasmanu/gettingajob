import { createHash, timingSafeEqual } from "node:crypto";

import { NextResponse, type NextRequest } from "next/server";

import { sendReminders } from "@/lib/reminders";
import { createAdminClient } from "@/lib/supabase/admin";

function sha256(value: string): Buffer {
  return createHash("sha256").update(value).digest();
}

/** Hashing first gives equal lengths, so the comparison leaks no timing. */
function isAuthorized(request: NextRequest): boolean {
  const secret = process.env.CRON_SECRET;
  const header = request.headers.get("authorization");
  if (!secret || !header) {
    return false;
  }
  return timingSafeEqual(sha256(header), sha256(`Bearer ${secret}`));
}

/** Called once a day by Vercel Cron, which sends CRON_SECRET in the header. */
export async function GET(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const counts = await sendReminders(createAdminClient());
    return NextResponse.json(counts);
  } catch (error) {
    console.error(
      "Reminder job failed:",
      error instanceof Error ? error.message : "unknown error",
    );
    return NextResponse.json({ error: "Reminder job failed" }, { status: 500 });
  }
}
