import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { requireUser } from "@/lib/auth";
import { getUserTimeZone } from "@/lib/profile";
import { createClient } from "@/lib/supabase/server";
import { utcToLocalDateTimeInput } from "@/lib/timezone";
import type { ApplicationFormValues, ApplicationStatus } from "@/types/application";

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
          <p className="mt-6 text-sm text-zinc-500">Loading the application…</p>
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
  const supabase = await createClient();
  const timeZone = await getUserTimeZone(supabase, user.id);

  const { data, error } = await supabase
    .from("applications")
    .select("id, company, role, job_url, status, applied_on, deadline_at, notes")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) {
    console.error("Load application failed:", error.message);
    throw new Error("Could not load the application.");
  }
  if (!data) {
    notFound();
  }

  const initial: ApplicationFormValues = {
    company: data.company ?? "",
    role: data.role ?? "",
    jobUrl: data.job_url ?? "",
    status: (data.status ?? "wishlist") as ApplicationStatus,
    appliedOn: data.applied_on ?? "",
    deadlineLocal: data.deadline_at
      ? utcToLocalDateTimeInput(data.deadline_at, timeZone)
      : "",
    notes: data.notes ?? "",
  };

  return (
    <>
      <ApplicationForm
        action={updateApplication}
        initial={initial}
        submitLabel="Save changes"
        applicationId={data.id}
      />
      <div className="mt-10 border-t border-zinc-200 pt-6 dark:border-zinc-800">
        <DeleteApplicationForm applicationId={data.id} />
      </div>
    </>
  );
}
