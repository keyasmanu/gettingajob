import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";

import { LOCAL_DATE_TIME, localDateTimeToUtc } from "@/lib/timezone";
import {
  ROUND_STATUSES,
  ROUND_TYPES,
  type Round,
  type RoundField,
  type RoundFormValues,
  type RoundStatus,
  type RoundType,
} from "@/types/round";

/** Columns read for the rounds list and edit page. */
export const ROUND_COLUMNS =
  "id, application_id, type, scheduled_at, status, notes";

const idSchema = z.uuid();
const typeSchema = z.enum(ROUND_TYPES, { error: "Choose a valid round type." });
const statusSchema = z.enum(ROUND_STATUSES, { error: "Choose a valid status." });

/** Returns the id when it is a valid UUID, otherwise null. */
export function parseRoundId(value: unknown): string | null {
  const result = idSchema.safeParse(value);
  return result.success ? result.data : null;
}

function isRoundType(value: string): value is RoundType {
  return (ROUND_TYPES as readonly string[]).includes(value);
}

function isRoundStatus(value: string): value is RoundStatus {
  return (ROUND_STATUSES as readonly string[]).includes(value);
}

/** Loads the rounds of one application: soonest scheduled first, unscheduled last. */
export async function listRounds(
  supabase: SupabaseClient,
  applicationId: string,
  userId: string,
): Promise<Round[]> {
  const { data, error } = await supabase
    .from("rounds")
    .select(ROUND_COLUMNS)
    .eq("application_id", applicationId)
    .eq("user_id", userId)
    .order("scheduled_at", { ascending: true, nullsFirst: false })
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Load rounds failed:", error.message);
    throw new Error("Could not load the interview rounds.");
  }

  return (data ?? []) as Round[];
}

const roundSchema = z.object({
  type: typeSchema,
  scheduled_local: z
    .string()
    .trim()
    .refine(
      (value) => value === "" || LOCAL_DATE_TIME.test(value),
      "Enter a valid date and time.",
    )
    .transform((value) => (value === "" ? null : value)),
  status: z.preprocess(
    (value) => (value === "" || value == null ? "scheduled" : value),
    statusSchema,
  ),
  notes: z
    .string()
    .trim()
    .max(5000, "Notes must be 5000 characters or fewer.")
    .transform((value) => (value === "" ? null : value)),
});

export type ParsedRound = {
  type: RoundType;
  scheduled_at: string | null;
  status: RoundStatus;
  notes: string | null;
};

export type ParseRoundResult =
  | { ok: true; row: ParsedRound }
  | { ok: false; fieldErrors: Partial<Record<RoundField, string>> };

function readField(formData: FormData, name: RoundField): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

/** Reads the form fields as typed, to show them again after an error. */
export function readRoundFormValues(formData: FormData): RoundFormValues {
  const type = readField(formData, "type");
  const status = readField(formData, "status");
  return {
    type: isRoundType(type) ? type : ROUND_TYPES[0],
    scheduledLocal: readField(formData, "scheduled_local"),
    status: isRoundStatus(status) ? status : "scheduled",
    notes: readField(formData, "notes"),
  };
}

/**
 * Validates the round form and converts the local scheduled time to UTC using
 * the user's profile timezone.
 */
export function parseRoundForm(
  formData: FormData,
  timeZone: string,
): ParseRoundResult {
  const raw = {
    type: readField(formData, "type"),
    scheduled_local: readField(formData, "scheduled_local"),
    status: readField(formData, "status"),
    notes: readField(formData, "notes"),
  };

  const result = roundSchema.safeParse(raw);
  if (!result.success) {
    const flattened = z.flattenError(result.error).fieldErrors;
    const fieldErrors: Partial<Record<RoundField, string>> = {};
    for (const [field, messages] of Object.entries(flattened)) {
      if (messages && messages.length > 0) {
        fieldErrors[field as RoundField] = messages[0];
      }
    }
    return { ok: false, fieldErrors };
  }

  let scheduledAt: string | null = null;
  if (result.data.scheduled_local) {
    const utc = localDateTimeToUtc(result.data.scheduled_local, timeZone);
    if (!utc) {
      return {
        ok: false,
        fieldErrors: {
          scheduled_local:
            "That date and time does not exist in your timezone.",
        },
      };
    }
    scheduledAt = utc.toISOString();
  }

  return {
    ok: true,
    row: {
      type: result.data.type,
      scheduled_at: scheduledAt,
      status: result.data.status,
      notes: result.data.notes,
    },
  };
}
