import Link from "next/link";

import { calendarDayDifference, formatInTimeZone } from "@/lib/timezone";
import { upcomingItemLabel } from "@/lib/upcoming";
import type { UpcomingItem } from "@/types/upcoming";

type UpcomingItemCardProps = {
  item: UpcomingItem;
  /** The moment the list was loaded, used to decide what is overdue. */
  checkedAt: number;
  timeZone: string;
};

export function upcomingItemKey(item: UpcomingItem): string {
  return item.kind === "deadline"
    ? `deadline-${item.applicationId}`
    : `round-${item.roundId}`;
}

function relativeDayLabel(days: number): string {
  if (days === 0) {
    return "Today";
  }
  if (days === 1) {
    return "Tomorrow";
  }
  if (days === -1) {
    return "Yesterday";
  }
  return days > 1 ? `in ${days} days` : `${-days} days ago`;
}

/** One deadline or round, linked to its application. */
export function UpcomingItemCard({
  item,
  checkedAt,
  timeZone,
}: UpcomingItemCardProps) {
  const overdue = Date.parse(item.at) < checkedAt;
  const dayDiff = calendarDayDifference(item.at, checkedAt, timeZone);
  const hint = dayDiff === null ? null : relativeDayLabel(dayDiff);

  return (
    <Link
      href={`/applications/${item.applicationId}`}
      className={`flex min-h-11 flex-wrap items-center justify-between gap-3 rounded-xl border p-4 outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2 dark:focus-visible:ring-zinc-100 dark:focus-visible:ring-offset-zinc-950 ${
        overdue
          ? "border-red-300 bg-red-50 hover:bg-red-100 dark:border-red-800 dark:bg-red-950/60 dark:hover:bg-red-950"
          : "border-zinc-200 hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-900"
      }`}
    >
      <div className="min-w-0">
        <p className="font-medium break-words">
          {item.company}
          <span className="font-normal text-zinc-600 dark:text-zinc-400">
            {" "}
            — {item.role}
          </span>
        </p>
        <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
          {upcomingItemLabel(item)} · {formatInTimeZone(item.at, timeZone)}
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        {overdue ? (
          <span className="inline-flex items-center rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-800 dark:bg-red-900 dark:text-red-100">
            Overdue
          </span>
        ) : null}
        {hint ? (
          <span
            className={`text-xs ${
              overdue
                ? "font-medium text-red-800 dark:text-red-200"
                : "text-zinc-500 dark:text-zinc-400"
            }`}
          >
            {hint}
          </span>
        ) : null}
      </div>
    </Link>
  );
}
