import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { STATUS_LABELS } from "@/lib/application-status";
import { listApplications } from "@/lib/applications";
import { requireUser } from "@/lib/auth";
import { getUserTimeZone } from "@/lib/profile";
import { createClient } from "@/lib/supabase/server";
import { listUpcomingItems } from "@/lib/upcoming";
import { APPLICATION_STATUSES, type Application } from "@/types/application";

import { EmptyApplications } from "../applications/empty-state";
import { primaryLinkClass } from "../applications/link-styles";
import {
  UpcomingItemCard,
  upcomingItemKey,
} from "../upcoming/upcoming-item-card";

export const metadata: Metadata = {
  title: "Dashboard | Placement Tracker",
};

/** At most this many overdue items, and this many future ones. */
const ITEMS_PER_GROUP = 5;

export default function DashboardPage() {
  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <Link href="/applications/new" className={primaryLinkClass}>
          Add application
        </Link>
      </div>
      <Suspense
        fallback={
          <p className="mt-6 text-sm text-zinc-500 dark:text-zinc-400">
            Loading your dashboard…
          </p>
        }
      >
        <DashboardSummary />
      </Suspense>
    </section>
  );
}

async function DashboardSummary() {
  const user = await requireUser();
  const supabase = await createClient();
  const [applications, { items, checkedAt }, timeZone] = await Promise.all([
    listApplications(supabase, user.id),
    listUpcomingItems(supabase, user.id),
    getUserTimeZone(supabase, user.id),
  ]);

  if (applications.length === 0) {
    return <EmptyApplications />;
  }

  // Items are sorted soonest first, so the latest overdue ones come last.
  const overdue = items.filter((item) => Date.parse(item.at) < checkedAt);
  const future = items.slice(overdue.length);
  const shown = [
    ...overdue.slice(-ITEMS_PER_GROUP),
    ...future.slice(0, ITEMS_PER_GROUP),
  ];

  return (
    <>
      <StatusCounts applications={applications} />
      <section className="mt-8" aria-labelledby="attention-heading">
        <div className="flex flex-wrap items-center justify-between gap-x-3">
          <h2 id="attention-heading" className="text-lg font-semibold">
            Needs attention
          </h2>
          <Link
            href="/upcoming"
            className="inline-flex min-h-11 items-center rounded text-sm font-medium underline outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 dark:focus-visible:ring-zinc-100"
          >
            View all upcoming
          </Link>
        </div>
        {shown.length === 0 ? (
          <p className="mt-2 rounded-xl border border-dashed border-zinc-300 p-6 text-center text-sm text-zinc-600 dark:border-zinc-700 dark:text-zinc-400">
            Nothing is due. Add a deadline or schedule a round to see it here.
          </p>
        ) : (
          <ul className="mt-2 flex flex-col gap-3">
            {shown.map((item) => (
              <li key={upcomingItemKey(item)}>
                <UpcomingItemCard
                  item={item}
                  checkedAt={checkedAt}
                  timeZone={timeZone}
                />
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

/** One tile per status. Each opens the applications list with that filter. */
function StatusCounts({ applications }: { applications: Application[] }) {
  return (
    <ul
      aria-label="Applications by status"
      className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3"
    >
      {APPLICATION_STATUSES.map((status) => (
        <li key={status}>
          <Link
            href={`/applications?status=${status}`}
            className="flex h-full flex-col rounded-xl border border-zinc-200 p-4 outline-none hover:bg-zinc-50 focus-visible:ring-2 focus-visible:ring-zinc-900 dark:border-zinc-800 dark:hover:bg-zinc-900 dark:focus-visible:ring-zinc-100"
          >
            <span className="text-2xl font-semibold">
              {applications.filter((item) => item.status === status).length}
            </span>
            <span className="text-sm text-zinc-600 dark:text-zinc-400">
              {STATUS_LABELS[status]}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
