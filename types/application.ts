export const APPLICATION_STATUSES = [
  "wishlist",
  "applied",
  "oa",
  "interview",
  "offer",
  "rejected",
] as const;

export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

/** A row from public.applications, as read for display in the app. */
export type Application = {
  id: string;
  company: string;
  role: string;
  job_url: string | null;
  status: ApplicationStatus;
  applied_on: string | null;
  deadline_at: string | null;
  notes: string | null;
};

/** Field names sent by the application form. */
export type ApplicationField =
  | "company"
  | "role"
  | "job_url"
  | "status"
  | "applied_on"
  | "deadline_local"
  | "notes";

/** Values shown in the application form (edit mode fills them from the row). */
export type ApplicationFormValues = {
  company: string;
  role: string;
  jobUrl: string;
  status: ApplicationStatus;
  appliedOn: string;
  deadlineLocal: string;
  notes: string;
};

/** Result returned by the application Server Actions to the form. */
export type ActionState = {
  error?: string;
  fieldErrors?: Partial<Record<ApplicationField, string>>;
  /** Submitted values, sent back so the form keeps them after an error. */
  values?: ApplicationFormValues;
};
