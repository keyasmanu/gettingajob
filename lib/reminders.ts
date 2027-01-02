import "server-only";

import type { SupabaseClient, User } from "@supabase/supabase-js";

import { sendDigest } from "@/lib/email";
import { getUserTimeZone } from "@/lib/profile";
import { utcToLocalDateTimeInput } from "@/lib/timezone";
import { listUpcomingItems } from "@/lib/upcoming";
import type { UpcomingItem } from "@/types/upcoming";

const REMINDER_WINDOW_MS = 48 * 60 * 60 * 1000;
const USERS_PER_PAGE = 200;

/** A row in public.reminders_sent. */
type ReminderRow = {
  user_id: string;
  item_type: "application" | "round";
  item_id: string;
  /** The day the item is due, so moving it to another day reminds again. */
  remind_date: string;
};

type UserOutcome = "sent" | "skipped" | "failed" | "unrecorded";

/** "unrecorded": the email went out, but saving that failed, so it may repeat. */
export type ReminderCounts = Record<UserOutcome, number> & { users: number };

/** Emails each user one digest of items due in the next 48 hours. */
export async function sendReminders(
  supabase: SupabaseClient,
  nowMs: number = Date.now(),
): Promise<ReminderCounts> {
  const counts: ReminderCounts = {
    users: 0,
    sent: 0,
    skipped: 0,
    failed: 0,
    unrecorded: 0,
  };

  for (const user of await listAllUsers(supabase)) {
    counts.users += 1;
    try {
      counts[await remindUser(supabase, user, nowMs)] += 1;
    } catch (error) {
      counts.failed += 1;
      console.error("Reminder failed for one user:", {
        userId: user.id,
        name: error instanceof Error ? error.name : "unknown",
      });
    }
  }

  return counts;
}

async function listAllUsers(supabase: SupabaseClient): Promise<User[]> {
  const users: User[] = [];
  for (let page = 1; ; page += 1) {
    const { data, error } = await supabase.auth.admin.listUsers({
      page,
      perPage: USERS_PER_PAGE,
    });
    if (error) {
      console.error("Load users for reminders failed:", error.message);
      throw new Error("Could not load users.");
    }
    users.push(...data.users);
    if (data.users.length < USERS_PER_PAGE) {
      return users;
    }
  }
}

/**
 * The address comes from Supabase Auth and must be confirmed. Users can edit
 * profiles.email, so using it could send mail to a stranger.
 */
function reminderEmail(user: User): string | null {
  if (!user.email || !user.email_confirmed_at) {
    return null;
  }
  const demoEmail = process.env.DEMO_USER_EMAIL?.trim().toLowerCase();
  return user.email.toLowerCase() === demoEmail ? null : user.email;
}

async function remindUser(
  supabase: SupabaseClient,
  user: User,
  nowMs: number,
): Promise<UserOutcome> {
  const email = reminderEmail(user);
  if (!email) {
    return "skipped";
  }

  const { items } = await listUpcomingItems(
    supabase,
    user.id,
    nowMs,
    REMINDER_WINDOW_MS,
  );
  if (items.length === 0) {
    return "skipped";
  }

  const timeZone = await getUserTimeZone(supabase, user.id);
  const alreadySent = await loadSentKeys(supabase, user.id, items);
  const pending = items
    .map((item) => ({ item, row: toReminderRow(item, user.id, timeZone) }))
    .filter(({ row }) => !alreadySent.has(reminderKey(row)));
  if (pending.length === 0) {
    return "skipped";
  }

  const result = await sendDigest(
    email,
    pending.map(({ item }) => item),
    timeZone,
  );
  if (!result.ok) {
    console.error("Reminder not sent:", {
      userId: user.id,
      reason: result.reason,
    });
    return "failed";
  }

  const { error } = await supabase.from("reminders_sent").upsert(
    pending.map(({ row }) => row),
    { onConflict: "item_type,item_id,remind_date", ignoreDuplicates: true },
  );
  if (error) {
    console.error("Reminder sent but not recorded:", {
      userId: user.id,
      message: error.message,
    });
    return "unrecorded";
  }
  return "sent";
}

function toReminderRow(
  item: UpcomingItem,
  userId: string,
  timeZone: string,
): ReminderRow {
  const isRound = item.kind === "round";
  return {
    user_id: userId,
    item_type: isRound ? "round" : "application",
    item_id: isRound ? item.roundId : item.applicationId,
    remind_date: utcToLocalDateTimeInput(item.at, timeZone).slice(0, 10),
  };
}

function reminderKey(row: Omit<ReminderRow, "user_id">): string {
  return `${row.item_type}:${row.item_id}:${row.remind_date}`;
}

async function loadSentKeys(
  supabase: SupabaseClient,
  userId: string,
  items: UpcomingItem[],
): Promise<Set<string>> {
  const { data, error } = await supabase
    .from("reminders_sent")
    .select("item_type, item_id, remind_date")
    .eq("user_id", userId)
    .in(
      "item_id",
      items.map((item) =>
        item.kind === "round" ? item.roundId : item.applicationId,
      ),
    );
  if (error) {
    console.error("Load sent reminders failed:", error.message);
    throw new Error("Could not load sent reminders.");
  }
  return new Set(
    ((data ?? []) as Omit<ReminderRow, "user_id">[]).map(reminderKey),
  );
}
