import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";

import { LOCAL_DATE_TIME, localDateTimeToUtc } from "@/lib/timezone";
import {
  APPLICATION_STATUSES,
  type Application,
  type ApplicationField,
  type ApplicationFormValues,
  type ApplicationStatus,
} from "@/types/application";

/** Columns read for the application list and edit pages. */
export const APPLICATION_COLUMNS =
  "id, company, role, job_url, status, applied_on, deadline_at, notes";

const DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/;
const idSchema = z.uuid();
const statusSchema = z.enum(APPLICATION_STATUSES, {
  error: "Choose a valid status.",
});

/** Returns the id when it is a valid UUID, otherwise null. */
export function parseApplicationId(value: unknown): string | null {
  const result = idSchema.safeParse(value);
  return result.success ? result.data : null;
}

/** Returns the status when it is a known status, otherwise null. */
export function parseApplicationStatus(
  value: unknown,
): ApplicationStatus | null {
  const result = statusSchema.safeParse(value);
  return result.success ? result.data : null;
}

/** Loads the user's applications, newest first. */
export async function listApplications(
  supabase: SupabaseClient,
  userId: string,
): Promise<Application[]> {
  const { data, error } = await supabase
    .from("applications")
    .select(APPLICATION_COLUMNS)
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Load applications failed:", error.message);
    throw new Error("Could not load your applications.");
  }

  return (data ?? []) as Application[];
}

/** Loads one application that belongs to the user, or null when none matches. */
export async function getApplicationForUser(
  supabase: SupabaseClient,
  id: string,
  userId: string,
): Promise<Application | null> {
  const { data, error } = await supabase
    .from("applications")
    .select(APPLICATION_COLUMNS)
    .eq("id", id)
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    console.error("Load application failed:", error.message);
    throw new Error("Could not load the application.");
  }

  return (data as Application | null) ?? null;
}

function isApplicationStatus(value: string): value is ApplicationStatus {
  return (APPLICATION_STATUSES as readonly string[]).includes(value);
}

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function isValidDateOnly(value: string): boolean {
  const match = DATE_ONLY.exec(value);
  if (!match) {
    return false;
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

const applicationSchema = z.object({
  company: z
    .string()
    .trim()
    .min(1, "Company is required.")
    .max(150, "Company must be 150 characters or fewer."),
  role: z
    .string()
    .trim()
    .min(1, "Role is required.")
    .max(150, "Role must be 150 characters or fewer."),
  job_url: z
    .string()
    .trim()
    .max(2000, "Job URL is too long.")
    .refine(
      (value) => value === "" || isHttpUrl(value),
      "Enter a full URL that starts with http:// or https://.",
    )
    .transform((value) => (value === "" ? null : value)),
  status: z.preprocess(
    (value) => (value === "" || value == null ? "wishlist" : value),
    statusSchema,
  ),
  applied_on: z
    .string()
    .trim()
    .refine(
      (value) => value === "" || isValidDateOnly(value),
      "Enter a valid applied date.",
    )
    .transform((value) => (value === "" ? null : value)),
  deadline_local: z
    .string()
    .trim()
    .refine(
      (value) => value === "" || LOCAL_DATE_TIME.test(value),
      "Enter a valid deadline date and time.",
    )
    .transform((value) => (value === "" ? null : value)),
  notes: z
    .string()
    .trim()
    .max(5000, "Notes must be 5000 characters or fewer.")
    .transform((value) => (value === "" ? null : value)),
});

export type ParsedApplication = {
  company: string;
  role: string;
  job_url: string | null;
  status: ApplicationStatus;
  applied_on: string | null;
  deadline_at: string | null;
  notes: string | null;
};

export type ParseApplicationResult =
  | { ok: true; row: ParsedApplication }
  | { ok: false; fieldErrors: Partial<Record<ApplicationField, string>> };

function readField(formData: FormData, name: ApplicationField): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

/** Reads the form fields as typed, to show them again after an error. */
export function readApplicationFormValues(
  formData: FormData,
): ApplicationFormValues {
  const status = readField(formData, "status");
  return {
    company: readField(formData, "company"),
    role: readField(formData, "role"),
    jobUrl: readField(formData, "job_url"),
    status: isApplicationStatus(status) ? status : "wishlist",
    appliedOn: readField(formData, "applied_on"),
    deadlineLocal: readField(formData, "deadline_local"),
    notes: readField(formData, "notes"),
  };
}

/**
 * Validates the application form and converts the local deadline to UTC using
 * the user's profile timezone.
 */
export function parseApplicationForm(
  formData: FormData,
  timeZone: string,
): ParseApplicationResult {
  const raw = {
    company: readField(formData, "company"),
    role: readField(formData, "role"),
    job_url: readField(formData, "job_url"),
    status: readField(formData, "status"),
    applied_on: readField(formData, "applied_on"),
    deadline_local: readField(formData, "deadline_local"),
    notes: readField(formData, "notes"),
  };

  const result = applicationSchema.safeParse(raw);
  if (!result.success) {
    const flattened = z.flattenError(result.error).fieldErrors;
    const fieldErrors: Partial<Record<ApplicationField, string>> = {};
    for (const [field, messages] of Object.entries(flattened)) {
      if (messages && messages.length > 0) {
        fieldErrors[field as ApplicationField] = messages[0];
      }
    }
    return { ok: false, fieldErrors };
  }

  let deadlineAt: string | null = null;
  if (result.data.deadline_local) {
    const utc = localDateTimeToUtc(result.data.deadline_local, timeZone);
    if (!utc) {
      return {
        ok: false,
        fieldErrors: {
          deadline_local: "That date and time does not exist in your timezone.",
        },
      };
    }
    deadlineAt = utc.toISOString();
  }

  return {
    ok: true,
    row: {
      company: result.data.company,
      role: result.data.role,
      job_url: result.data.job_url,
      status: result.data.status,
      applied_on: result.data.applied_on,
      deadline_at: deadlineAt,
      notes: result.data.notes,
    },
  };
}
