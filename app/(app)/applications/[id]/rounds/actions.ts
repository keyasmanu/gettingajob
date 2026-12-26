"use server";

import type { SupabaseClient } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { parseApplicationId } from "@/lib/applications";
import { requireUser } from "@/lib/auth";
import { getUserTimeZone } from "@/lib/profile";
import {
  parseRoundForm,
  parseRoundId,
  readRoundFormValues,
} from "@/lib/rounds";
import { createClient } from "@/lib/supabase/server";
import type { RoundActionState } from "@/types/round";

const APPLICATION_NOT_FOUND = "Application not found.";
const ROUND_NOT_FOUND = "Round not found.";
const SAVE_FAILED = "Could not save the round. Please try again.";
const DELETE_FAILED = "Could not delete the round. Please try again.";

/** Checks that the application exists and belongs to the user. */
async function checkApplication(
  supabase: SupabaseClient,
  applicationId: string,
  userId: string,
): Promise<"ok" | "missing" | "error"> {
  const { data, error } = await supabase
    .from("applications")
    .select("id")
    .eq("id", applicationId)
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    console.error("Load application failed:", error.message);
    return "error";
  }
  return data ? "ok" : "missing";
}

export async function createRound(
  _state: RoundActionState,
  formData: FormData,
): Promise<RoundActionState> {
  const user = await requireUser();
  const values = readRoundFormValues(formData);
  const applicationId = parseApplicationId(formData.get("application_id"));
  if (!applicationId) {
    return { error: APPLICATION_NOT_FOUND, values };
  }

  const supabase = await createClient();
  const access = await checkApplication(supabase, applicationId, user.id);
  if (access === "missing") {
    return { error: APPLICATION_NOT_FOUND, values };
  }
  if (access === "error") {
    return { error: SAVE_FAILED, values };
  }

  const timeZone = await getUserTimeZone(supabase, user.id);
  const parsed = parseRoundForm(formData, timeZone);
  if (!parsed.ok) {
    return { fieldErrors: parsed.fieldErrors, values };
  }

  const { error } = await supabase.from("rounds").insert({
    ...parsed.row,
    application_id: applicationId,
    user_id: user.id,
  });

  if (error) {
    console.error("Create round failed:", error.message);
    return { error: SAVE_FAILED, values };
  }

  revalidatePath(`/applications/${applicationId}`);
  redirect(`/applications/${applicationId}`);
}

export async function updateRound(
  _state: RoundActionState,
  formData: FormData,
): Promise<RoundActionState> {
  const user = await requireUser();
  const values = readRoundFormValues(formData);
  const applicationId = parseApplicationId(formData.get("application_id"));
  const roundId = parseRoundId(formData.get("id"));
  if (!applicationId) {
    return { error: APPLICATION_NOT_FOUND, values };
  }
  if (!roundId) {
    return { error: ROUND_NOT_FOUND, values };
  }

  const supabase = await createClient();
  const timeZone = await getUserTimeZone(supabase, user.id);
  const parsed = parseRoundForm(formData, timeZone);
  if (!parsed.ok) {
    return { fieldErrors: parsed.fieldErrors, values };
  }

  const { data, error } = await supabase
    .from("rounds")
    .update(parsed.row)
    .eq("id", roundId)
    .eq("application_id", applicationId)
    .eq("user_id", user.id)
    .select("id");

  if (error) {
    console.error("Update round failed:", error.message);
    return { error: SAVE_FAILED, values };
  }
  if (!data || data.length === 0) {
    return { error: ROUND_NOT_FOUND, values };
  }

  revalidatePath(`/applications/${applicationId}`);
  redirect(`/applications/${applicationId}`);
}

export async function deleteRound(
  _state: RoundActionState,
  formData: FormData,
): Promise<RoundActionState> {
  const user = await requireUser();
  const applicationId = parseApplicationId(formData.get("application_id"));
  const roundId = parseRoundId(formData.get("id"));
  if (!applicationId) {
    return { error: APPLICATION_NOT_FOUND };
  }
  if (!roundId) {
    return { error: ROUND_NOT_FOUND };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("rounds")
    .delete()
    .eq("id", roundId)
    .eq("application_id", applicationId)
    .eq("user_id", user.id)
    .select("id");

  if (error) {
    console.error("Delete round failed:", error.message);
    return { error: DELETE_FAILED };
  }
  if (!data || data.length === 0) {
    return { error: ROUND_NOT_FOUND };
  }

  revalidatePath(`/applications/${applicationId}`);
  redirect(`/applications/${applicationId}`);
}
