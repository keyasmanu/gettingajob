import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { APPLICATION_COLUMNS } from "@/lib/applications";
import { requireUser } from "@/lib/auth";
import { getUserTimeZone } from "@/lib/profile";
import { createClient } from "@/lib/supabase/server";
import { formatInTimeZone } from "@/lib/timezone";
import type { Application } from "@/types/application";

import { StatusBadge } from "./status-badge";

export const metadata: Metadata = {
  title: "Applications | Placement Tracker",
};

const primaryLinkClass =
  "inline-flex min-h-11 items-center justify-center rounded-lg bg-zinc-900 px-4 py-2 text-sm font-semibold text-white outline-none hover:bg-zinc-700 focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-300";

export default function ApplicationsPage() {
  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Applications</h1>
        <Link href="/applications/new" className={primaryLinkClass}>
          Add application
        </Link>
      </div>
      <Suspense
        fallback={
          <p className="mt-6 text-sm text-zinc-500">Loading your applications…</p>
        }
      >
        <ApplicationList />
      </Suspense>
    </section>
  );
}

async function ApplicationList() {
  const user = await requireUser();
  const supabase = await createClient();
  const timeZone = await getUserTimeZone(supabase, user.id);

  const { data, error } = await supabase
    .from("applications")
    .select(APPLICATION_COLUMNS)
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Load applications failed:", error.message);
    throw new Error("Could not load your applications.");
  }

  const applications = (data ?? []) as Application[];

  if (applications.length === 0) {
    return (
      <div className="mt-6 rounded-xl border border-dashed border-zinc-300 p-8 text-center dark:border-zinc-700">
        <h2 className="text-lg font-semibold">Add your first application</h2>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Track a company and role, then add deadlines and interview rounds.
        </p>
        <Link href="/applications/new" className={`mt-4 ${primaryLinkClass}`}>
          Add application
        </Link>
      </div>
    );
  }

  return (
    <ul className="mt-6 flex flex-col gap-3">
      {applications.map((application) => (
        <li key={application.id}>
          <Link
            href={`/applications/${application.id}/edit`}
            className="flex flex-col gap-2 rounded-xl border border-zinc-200 p-4 outline-none hover:bg-zinc-50 focus-visible:ring-2 focus-visible:ring-zinc-900 sm:flex-row sm:items-center sm:justify-between dark:border-zinc-800 dark:hover:bg-zinc-900"
          >
            <div className="min-w-0">
              <p className="truncate font-medium">{application.company}</p>
              <p className="truncate text-sm text-zinc-600 dark:text-zinc-400">
                {application.role}
              </p>
              {application.deadline_at ? (
                <p className="mt-1 text-xs text-zinc-500">
                  Deadline: {formatInTimeZone(application.deadline_at, timeZone)}
                </p>
              ) : null}
            </div>
            <StatusBadge status={application.status} />
          </Link>
        </li>
      ))}
    </ul>
  );
}
