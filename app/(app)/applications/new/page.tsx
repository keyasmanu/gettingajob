import type { Metadata } from "next";

import type { ApplicationFormValues } from "@/types/application";

import { createApplication } from "../actions";
import { ApplicationForm } from "../application-form";

export const metadata: Metadata = {
  title: "Add application | Placement Tracker",
};

const emptyValues: ApplicationFormValues = {
  company: "",
  role: "",
  jobUrl: "",
  status: "wishlist",
  appliedOn: "",
  deadlineLocal: "",
  notes: "",
};

export default function NewApplicationPage() {
  return (
    <section>
      <h1 className="text-2xl font-semibold">Add application</h1>
      <ApplicationForm
        action={createApplication}
        initial={emptyValues}
        submitLabel="Add application"
      />
    </section>
  );
}
