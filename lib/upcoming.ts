import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import type { ApplicationStatus } from "@/types/application";
import { ROUND_TYPE_LABELS, type RoundStatus, type RoundType } from "@/types/round";
import type { UpcomingItem } from "@/types/upcoming";

/** Only these statuses still have a deadline ahead; the rest have met it. */
export const DEADLINE_STATUSES: readonly ApplicationStatus[] = [
  "wishlist",
  "offer",
];

/** Overdue items older than this are left out of the list. */
export const UPCOMING_OVERDUE_DAYS = 30;

/** The upcoming list never shows more items than this. */
export const UPCOMING_ITEM_LIMIT = 100;

const DAY_MS = 24 * 60 * 60 * 1000;

/** Names the item for display, for example "Deadline" or "Technical round". */
export function upcomingItemLabel(item: UpcomingItem): string {
  return item.kind === "deadline"
    ? "Deadline"
    : `${ROUND_TYPE_LABELS[item.roundType]} round`;
}

/** True when an application with this status still needs its deadline shown. */
export function isDeadlineStatus(status: ApplicationStatus): boolean {
  return DEADLINE_STATUSES.includes(status);
}

/** True when a round still counts: scheduled, and not on a rejected application. */
export function isRoundRelevant(
  roundStatus: RoundStatus,
  applicationStatus: ApplicationStatus,
): boolean {
  return roundStatus === "scheduled" && applicationStatus !== "rejected";
}

/**
 * True when an item belongs in the upcoming list: everything in the future,
 * and overdue items from the last UPCOMING_OVERDUE_DAYS days.
 */
export function isWithinUpcomingWindow(at: string, nowMs: number): boolean {
  const time = Date.parse(at);
  if (Number.isNaN(time)) {
    return false;
  }
  return time >= nowMs - UPCOMING_OVERDUE_DAYS * DAY_MS;
}

/** Sorts soonest first; ties keep the input order. */
export function compareUpcoming(a: UpcomingItem, b: UpcomingItem): number {
  return Date.parse(a.at) - Date.parse(b.at);
}

/** Drops old items, sorts soonest first, and caps the list. */
export function filterUpcomingItems(
  items: UpcomingItem[],
  nowMs: number,
): UpcomingItem[] {
  return items
    .filter((item) => isWithinUpcomingWindow(item.at, nowMs))
    .sort(compareUpcoming)
    .slice(0, UPCOMING_ITEM_LIMIT);
}

type DeadlineRow = {
  id: string;
  company: string;
  role: string;
  deadline_at: string | null;
};

type RoundRow = {
  id: string;
  application_id: string;
  type: RoundType;
  scheduled_at: string | null;
  applications: {
    company: string;
    role: string;
    status: ApplicationStatus;
  };
};

export type UpcomingResult = {
  items: UpcomingItem[];
  /** The moment used to sort and window the list, so the UI can compare too. */
  checkedAt: number;
};

/**
 * Loads the user's upcoming deadlines and scheduled rounds. Takes any Supabase
 * client (user session or admin) so the cron route can reuse it. With
 * dueWithinMs, it returns only items due from now until then, none overdue.
 */
export async function listUpcomingItems(
  supabase: SupabaseClient,
  userId: string,
  nowMs: number = Date.now(),
  dueWithinMs?: number,
): Promise<UpcomingResult> {
  const from = new Date(
    dueWithinMs === undefined ? nowMs - UPCOMING_OVERDUE_DAYS * DAY_MS : nowMs,
  ).toISOString();
  const to =
    dueWithinMs === undefined
      ? "infinity"
      : new Date(nowMs + dueWithinMs).toISOString();

  const [deadlinesResult, roundsResult] = await Promise.all([
    supabase
      .from("applications")
      .select("id, company, role, deadline_at")
      .eq("user_id", userId)
      .in("status", DEADLINE_STATUSES)
      .gte("deadline_at", from)
      .lte("deadline_at", to)
      .order("deadline_at", { ascending: true }),
    supabase
      .from("rounds")
      .select(
        "id, application_id, type, scheduled_at, applications!inner(company, role, status)",
      )
      .eq("user_id", userId)
      .eq("status", "scheduled")
      .neq("applications.status", "rejected")
      .gte("scheduled_at", from)
      .lte("scheduled_at", to)
      .order("scheduled_at", { ascending: true }),
  ]);

  if (deadlinesResult.error) {
    console.error("Load upcoming deadlines failed:", deadlinesResult.error.message);
    throw new Error("Could not load your upcoming items.");
  }
  if (roundsResult.error) {
    console.error("Load upcoming rounds failed:", roundsResult.error.message);
    throw new Error("Could not load your upcoming items.");
  }

  const deadlineRows = (deadlinesResult.data ?? []) as DeadlineRow[];
  const roundRows = (roundsResult.data ?? []) as unknown as RoundRow[];

  const items: UpcomingItem[] = [];

  for (const row of deadlineRows) {
    if (!row.deadline_at) {
      continue;
    }
    items.push({
      kind: "deadline",
      applicationId: row.id,
      company: row.company,
      role: row.role,
      at: row.deadline_at,
    });
  }

  for (const row of roundRows) {
    if (!row.scheduled_at || !row.applications) {
      continue;
    }
    if (!isRoundRelevant("scheduled", row.applications.status)) {
      continue;
    }
    items.push({
      kind: "round",
      roundId: row.id,
      applicationId: row.application_id,
      company: row.applications.company,
      role: row.applications.role,
      roundType: row.type,
      at: row.scheduled_at,
    });
  }

  return { items: filterUpcomingItems(items, nowMs), checkedAt: nowMs };
}
