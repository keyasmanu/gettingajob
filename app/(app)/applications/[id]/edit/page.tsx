import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import {
  getApplicationForUser,
  parseApplicationId,
} from "@/lib/applications";
import { requireUser } from "@/lib/auth";
import { getUserTimeZone } from "@/lib/profile";
import { createClient } from "@/lib/supabase/server";
import { utcToLocalDateTimeInput } from "@/lib/timezone";
import type { ApplicationFormValues } from "@/types/application";

import { updateApplication } from "../../actions";
import { ApplicationForm } from "../../application-form";
import { DeleteApplicationForm } from "../../delete-application-form";

export const metadata: Metadata = {
  title: "Edit application | Placement Tracker",
};

type PageProps = {
  params: Promise<{ id: string }>;
};

export default function EditApplicationPage({ params }: PageProps) {
  return (
    <section>
      <h1 className="text-2xl font-semibold">Edit application</h1>
      <Suspense
        fallback={
          <p className="mt-6 text-sm text-zinc-500 dark:text-zinc-400">Loading the application…</p>
        }
      >
        <EditApplicationData params={params} />
      </Suspense>
    </section>
  );
}

async function EditApplicationData({ params }: PageProps) {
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

  const initial: ApplicationFormValues = {
    company: application.company,
    role: application.role,
    jobUrl: application.job_url ?? "",
    status: application.status,
    appliedOn: application.applied_on ?? "",
    deadlineLocal: application.deadline_at
      ? utcToLocalDateTimeInput(application.deadline_at, timeZone)
      : "",
    notes: application.notes ?? "",
  };

  return (
    <>
      <ApplicationForm
        action={updateApplication}
        initial={initial}
        submitLabel="Save changes"
        applicationId={application.id}
      />
      <div className="mt-10 border-t border-zinc-200 pt-6 dark:border-zinc-800">
        <DeleteApplicationForm applicationId={application.id} />
      </div>
    </>
  );
}
