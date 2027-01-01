import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { requireUser } from "@/lib/auth";
import { getUserTimeZone } from "@/lib/profile";
import { createClient } from "@/lib/supabase/server";
import { calendarDayDifference, formatInTimeZone } from "@/lib/timezone";
import { listUpcomingItems } from "@/lib/upcoming";
import { ROUND_TYPE_LABELS } from "@/types/round";
import type { UpcomingItem } from "@/types/upcoming";

import { primaryLinkClass } from "../applications/link-styles";

export const metadata: Metadata = {
  title: "Upcoming | Placement Tracker",
};

export default function UpcomingPage() {
  return (
    <section>
      <h1 className="text-2xl font-semibold">Upcoming</h1>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        Deadlines and interview rounds, soonest first. Overdue items from the
        last 30 days stay at the top.
      </p>
      <Suspense
        fallback={
          <p className="mt-6 text-sm text-zinc-500">Loading your upcoming items…</p>
        }
      >
        <UpcomingList />
      </Suspense>
    </section>
  );
}

function itemKindLabel(item: UpcomingItem): string {
  return item.kind === "deadline"
    ? "Deadline"
    : `${ROUND_TYPE_LABELS[item.roundType]} round`;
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

async function UpcomingList() {
  const user = await requireUser();
  const supabase = await createClient();
  const timeZone = await getUserTimeZone(supabase, user.id);
  const { items, checkedAt } = await listUpcomingItems(supabase, user.id);

  if (items.length === 0) {
    return (
      <div className="mt-6 rounded-xl border border-dashed border-zinc-300 p-8 text-center dark:border-zinc-700">
        <h2 className="text-lg font-semibold">Nothing coming up</h2>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Add an application with a deadline, or schedule an interview round,
          and it will show here.
        </p>
        <Link href="/applications/new" className={`mt-4 ${primaryLinkClass}`}>
          Add application
        </Link>
      </div>
    );
  }

  return (
    <ul className="mt-6 flex flex-col gap-3">
      {items.map((item) => {
        const time = Date.parse(item.at);
        const overdue = time < checkedAt;
        const dayDiff = calendarDayDifference(item.at, checkedAt, timeZone);
        const hint = dayDiff === null ? null : relativeDayLabel(dayDiff);
        const key =
          item.kind === "deadline" ? `deadline-${item.applicationId}` : `round-${item.roundId}`;

        return (
          <li key={key}>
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
                  {itemKindLabel(item)} · {formatInTimeZone(item.at, timeZone)}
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
                        : "text-zinc-500"
                    }`}
                  >
                    {hint}
                  </span>
                ) : null}
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
