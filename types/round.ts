export const ROUND_TYPES = [
  "oa",
  "technical",
  "hr",
  "managerial",
  "other",
] as const;

export type RoundType = (typeof ROUND_TYPES)[number];

/** Values match the rounds.status check in supabase/schema.sql. */
export const ROUND_STATUSES = ["scheduled", "done", "cancelled"] as const;

export type RoundStatus = (typeof ROUND_STATUSES)[number];

export const ROUND_TYPE_LABELS: Record<RoundType, string> = {
  oa: "Online assessment",
  technical: "Technical",
  hr: "HR",
  managerial: "Managerial",
  other: "Other",
};

/** Shown everywhere, including future reminder emails. */
export const ROUND_STATUS_LABELS: Record<RoundStatus, string> = {
  scheduled: "Scheduled",
  done: "Completed",
  cancelled: "Cancelled",
};

/** A row from public.rounds, as read for display in the app. */
export type Round = {
  id: string;
  application_id: string;
  type: RoundType;
  scheduled_at: string | null;
  status: RoundStatus;
  notes: string | null;
};

/** Field names sent by the round form. */
export type RoundField = "type" | "scheduled_local" | "status" | "notes";

/** Values shown in the round form (edit mode fills them from the row). */
export type RoundFormValues = {
  type: RoundType;
  scheduledLocal: string;
  status: RoundStatus;
  notes: string;
};

/** Result returned by the round Server Actions to the form. */
export type RoundActionState = {
  error?: string;
  fieldErrors?: Partial<Record<RoundField, string>>;
  /** Submitted values, sent back so the form keeps them after an error. */
  values?: RoundFormValues;
};
