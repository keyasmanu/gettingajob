import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { requireUser } from "@/lib/auth";
import { getUserTimeZone } from "@/lib/profile";
import { createClient } from "@/lib/supabase/server";
import { listUpcomingItems } from "@/lib/upcoming";

import { primaryLinkClass } from "../applications/link-styles";
import { UpcomingItemCard, upcomingItemKey } from "./upcoming-item-card";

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
          <p className="mt-6 text-sm text-zinc-500 dark:text-zinc-400">Loading your upcoming items…</p>
        }
      >
        <UpcomingList />
      </Suspense>
    </section>
  );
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
      {items.map((item) => (
        <li key={upcomingItemKey(item)}>
          <UpcomingItemCard
            item={item}
            checkedAt={checkedAt}
            timeZone={timeZone}
          />
        </li>
      ))}
    </ul>
  );
}
