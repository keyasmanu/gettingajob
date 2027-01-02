import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { listApplications } from "@/lib/applications";
import { STATUS_LABELS } from "@/lib/application-status";
import { requireUser } from "@/lib/auth";
import { getUserTimeZone } from "@/lib/profile";
import { createClient } from "@/lib/supabase/server";
import { formatInTimeZone } from "@/lib/timezone";
import {
  APPLICATION_STATUSES,
  type Application,
  type ApplicationStatus,
} from "@/types/application";

import { updateApplicationStatus } from "../actions";
import { EmptyApplications } from "../empty-state";
import { primaryLinkClass, secondaryLinkClass } from "../link-styles";
import { StatusSelect } from "./status-select";

export const metadata: Metadata = {
  title: "Board | Placement Tracker",
};

export default function BoardPage() {
  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Board</h1>
        <div className="flex flex-wrap items-center gap-2">
          <Link href="/applications" className={secondaryLinkClass}>
            List view
          </Link>
          <Link href="/applications/new" className={primaryLinkClass}>
            Add application
          </Link>
        </div>
      </div>
      <Suspense
        fallback={
          <p className="mt-6 text-sm text-zinc-500 dark:text-zinc-400">Loading your board…</p>
        }
      >
        <Board />
      </Suspense>
    </section>
  );
}

function compareByDeadline(a: Application, b: Application): number {
  if (a.deadline_at === null || b.deadline_at === null) {
    return Number(a.deadline_at === null) - Number(b.deadline_at === null);
  }
  return Date.parse(a.deadline_at) - Date.parse(b.deadline_at);
}

function groupByStatus(
  applications: Application[],
): Record<ApplicationStatus, Application[]> {
  const columns = Object.fromEntries(
    APPLICATION_STATUSES.map((status) => [status, [] as Application[]]),
  ) as Record<ApplicationStatus, Application[]>;

  for (const application of applications) {
    columns[application.status].push(application);
  }

  // The list arrives newest first, and the sort is stable, so equal deadlines
  // keep the newest-first order.
  for (const status of APPLICATION_STATUSES) {
    columns[status].sort(compareByDeadline);
  }

  return columns;
}

async function Board() {
  const user = await requireUser();
  const supabase = await createClient();
  const timeZone = await getUserTimeZone(supabase, user.id);
  const applications = await listApplications(supabase, user.id);

  if (applications.length === 0) {
    return <EmptyApplications />;
  }

  const columns = groupByStatus(applications);

  return (
    <div className="-mx-4 mt-6 flex snap-x gap-4 overflow-x-auto px-4 pb-2">
      {APPLICATION_STATUSES.map((status) => {
        const headingId = `column-${status}`;
        return (
          <section
            key={status}
            aria-labelledby={headingId}
            className="flex w-72 shrink-0 snap-start flex-col gap-3 rounded-xl bg-zinc-50 p-3 dark:bg-zinc-900/60"
          >
            <h2
              id={headingId}
              className="flex items-center justify-between text-sm font-semibold"
            >
              {STATUS_LABELS[status]}
              <span className="rounded-full bg-zinc-200 px-2 text-xs font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                {columns[status].length}
              </span>
            </h2>
            {columns[status].length === 0 ? (
              <p className="rounded-lg border border-dashed border-zinc-300 p-4 text-center text-xs text-zinc-500 dark:text-zinc-400 dark:border-zinc-700">
                No applications here.
              </p>
            ) : (
              <ul className="flex flex-col gap-3">
                {columns[status].map((application) => (
                  <li
                    key={application.id}
                    className="rounded-xl border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-950"
                  >
                    <Link
                      href={`/applications/${application.id}`}
                      className="block rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2 dark:focus-visible:ring-zinc-100 dark:focus-visible:ring-offset-zinc-950"
                    >
                      <p className="font-medium break-words">
                        {application.company}
                      </p>
                      <p className="text-sm break-words text-zinc-600 dark:text-zinc-400">
                        {application.role}
                      </p>
                      <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                        {application.deadline_at
                          ? `Deadline: ${formatInTimeZone(application.deadline_at, timeZone)}`
                          : "No deadline"}
                      </p>
                    </Link>
                    <div className="mt-3">
                      <StatusSelect
                        action={updateApplicationStatus}
                        applicationId={application.id}
                        company={application.company}
                        status={application.status}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
}
