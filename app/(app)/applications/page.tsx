import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { listApplications } from "@/lib/applications";
import { requireUser } from "@/lib/auth";
import { getUserTimeZone } from "@/lib/profile";
import { createClient } from "@/lib/supabase/server";
import { formatInTimeZone } from "@/lib/timezone";

import { EmptyApplications } from "./empty-state";
import { primaryLinkClass, secondaryLinkClass } from "./link-styles";
import { StatusBadge } from "./status-badge";

export const metadata: Metadata = {
  title: "Applications | Placement Tracker",
};

export default function ApplicationsPage() {
  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Applications</h1>
        <div className="flex flex-wrap items-center gap-2">
          <Link href="/applications/board" className={secondaryLinkClass}>
            Board view
          </Link>
          <Link href="/applications/new" className={primaryLinkClass}>
            Add application
          </Link>
        </div>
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
  const applications = await listApplications(supabase, user.id);

  if (applications.length === 0) {
    return <EmptyApplications />;
  }

  return (
    <ul className="mt-6 flex flex-col gap-3">
      {applications.map((application) => (
        <li key={application.id}>
          <Link
            href={`/applications/${application.id}/edit`}
            className="flex flex-col gap-2 rounded-xl border border-zinc-200 p-4 outline-none hover:bg-zinc-50 focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2 sm:flex-row sm:items-center sm:justify-between dark:border-zinc-800 dark:hover:bg-zinc-900 dark:focus-visible:ring-zinc-100"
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
