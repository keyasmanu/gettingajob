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

type PageProps = {
  searchParams: Promise<{ notice?: string }>;
};

export default function ApplicationsPage({ searchParams }: PageProps) {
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
        <ApplicationList searchParams={searchParams} />
      </Suspense>
    </section>
  );
}

async function ApplicationList({ searchParams }: PageProps) {
  const user = await requireUser();
  const { notice } = await searchParams;
  const supabase = await createClient();
  const timeZone = await getUserTimeZone(supabase, user.id);
  const applications = await listApplications(supabase, user.id);

  const passwordNotice =
    notice === "password-updated" ? (
      <p
        role="status"
        className="mt-6 rounded-lg border border-green-300 bg-green-50 p-3 text-sm text-green-800 dark:border-green-800 dark:bg-green-950 dark:text-green-200"
      >
        Your password has been changed.
      </p>
    ) : null;

  if (applications.length === 0) {
    return (
      <>
        {passwordNotice}
        <EmptyApplications />
      </>
    );
  }

  return (
    <>
      {passwordNotice}
      <ul className="mt-6 flex flex-col gap-3">
        {applications.map((application) => (
          <li key={application.id}>
            <Link
              href={`/applications/${application.id}`}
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
    </>
  );
}
