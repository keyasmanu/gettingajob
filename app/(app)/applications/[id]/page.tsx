import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { getApplicationForUser, parseApplicationId } from "@/lib/applications";
import { requireUser } from "@/lib/auth";
import { getUserTimeZone } from "@/lib/profile";
import { listRounds } from "@/lib/rounds";
import { createClient } from "@/lib/supabase/server";
import { formatInTimeZone } from "@/lib/timezone";
import {
  ROUND_STATUS_LABELS,
  ROUND_TYPE_LABELS,
  type RoundFormValues,
} from "@/types/round";

import { secondaryLinkClass } from "../link-styles";
import { StatusBadge } from "../status-badge";
import { createRound } from "./rounds/actions";
import { RoundForm } from "./rounds/round-form";

export const metadata: Metadata = {
  title: "Application | Placement Tracker",
};

type PageProps = {
  params: Promise<{ id: string }>;
};

const emptyRoundValues: RoundFormValues = {
  type: "oa",
  scheduledLocal: "",
  status: "scheduled",
  notes: "",
};

export default function ApplicationPage({ params }: PageProps) {
  return (
    <section>
      <Suspense
        fallback={
          <p className="mt-6 text-sm text-zinc-500 dark:text-zinc-400">Loading the application…</p>
        }
      >
        <ApplicationDetail params={params} />
      </Suspense>
    </section>
  );
}

async function ApplicationDetail({ params }: PageProps) {
  const { id } = await params;
  const user = await requireUser();
  const applicationId = parseApplicationId(id);
  if (!applicationId) {
    notFound();
  }

  const supabase = await createClient();
  const timeZone = await getUserTimeZone(supabase, user.id);
  const application = await getApplicationForUser(
    supabase,
    applicationId,
    user.id,
  );
  if (!application) {
    notFound();
  }
  const rounds = await listRounds(supabase, application.id, user.id);

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm">
            <Link href="/applications" className="inline-flex min-h-11 items-center text-zinc-500 underline dark:text-zinc-400">
              Applications
            </Link>
          </p>
          <h1 className="mt-1 text-2xl font-semibold break-words">
            {application.company}
          </h1>
          <p className="text-sm break-words text-zinc-600 dark:text-zinc-400">
            {application.role}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={application.status} />
          <Link
            href={`/applications/${application.id}/edit`}
            className={secondaryLinkClass}
          >
            Edit application
          </Link>
        </div>
      </div>

      <dl className="mt-6 grid gap-3 rounded-xl border border-zinc-200 p-4 text-sm sm:grid-cols-2 dark:border-zinc-800">
        <div>
          <dt className="text-zinc-500 dark:text-zinc-400">Deadline</dt>
          <dd>
            {application.deadline_at
              ? formatInTimeZone(application.deadline_at, timeZone)
              : "No deadline"}
          </dd>
        </div>
        {application.applied_on ? (
          <div>
            <dt className="text-zinc-500 dark:text-zinc-400">Applied on</dt>
            <dd>{application.applied_on}</dd>
          </div>
        ) : null}
        {application.job_url ? (
          <div className="sm:col-span-2">
            <dt className="text-zinc-500 dark:text-zinc-400">Job URL</dt>
            <dd>
              <a
                href={application.job_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center break-all underline"
              >
                {application.job_url}
              </a>
            </dd>
          </div>
        ) : null}
      </dl>

      {application.notes ? (
        <div className="mt-4">
          <h2 className="text-sm font-medium text-zinc-500 dark:text-zinc-400">Notes</h2>
          <p className="mt-1 text-sm break-words whitespace-pre-line">
            {application.notes}
          </p>
        </div>
      ) : null}

      <section className="mt-10" aria-labelledby="rounds-heading">
        <h2 id="rounds-heading" className="text-xl font-semibold">
          Interview rounds
        </h2>
        {rounds.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-zinc-300 p-6 text-center dark:border-zinc-700">
            <p className="font-medium">No rounds yet</p>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              Add a round below to plan the next step.
            </p>
          </div>
        ) : (
          <ul className="mt-4 flex flex-col gap-3">
            {rounds.map((round) => (
              <li
                key={round.id}
                className="rounded-xl border border-zinc-200 p-4 dark:border-zinc-800"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-medium">
                      {ROUND_TYPE_LABELS[round.type]}
                    </p>
                    <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                      {round.scheduled_at
                        ? formatInTimeZone(round.scheduled_at, timeZone)
                        : "Not scheduled"}
                    </p>
                    <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                      {ROUND_STATUS_LABELS[round.status]}
                    </p>
                    {round.notes ? (
                      <p className="mt-2 text-sm break-words whitespace-pre-line text-zinc-700 dark:text-zinc-300">
                        {round.notes}
                      </p>
                    ) : null}
                  </div>
                  <Link
                    href={`/applications/${application.id}/rounds/${round.id}/edit`}
                    className={secondaryLinkClass}
                  >
                    Edit round
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section
        className="mt-10 border-t border-zinc-200 pt-6 dark:border-zinc-800"
        aria-labelledby="add-round-heading"
      >
        <h2 id="add-round-heading" className="text-xl font-semibold">
          Add round
        </h2>
        <RoundForm
          key={rounds.length}
          action={createRound}
          initial={emptyRoundValues}
          submitLabel="Add round"
          applicationId={application.id}
        />
      </section>
    </>
  );
}
