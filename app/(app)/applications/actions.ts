"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import {
  parseApplicationForm,
  parseApplicationId,
  parseApplicationStatus,
  readApplicationFormValues,
} from "@/lib/applications";
import { requireUser } from "@/lib/auth";
import { getUserTimeZone } from "@/lib/profile";
import { createClient } from "@/lib/supabase/server";
import type { ActionState } from "@/types/application";

const NOT_FOUND = "Application not found.";
const SAVE_FAILED = "Could not save the application. Please try again.";
const DELETE_FAILED = "Could not delete the application. Please try again.";
const STATUS_FAILED = "Could not update the status. Please try again.";

export async function createApplication(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireUser();
  const supabase = await createClient();
  const timeZone = await getUserTimeZone(supabase, user.id);
  const values = readApplicationFormValues(formData);

  const parsed = parseApplicationForm(formData, timeZone);
  if (!parsed.ok) {
    return { fieldErrors: parsed.fieldErrors, values };
  }

  const { error } = await supabase
    .from("applications")
    .insert({ ...parsed.row, user_id: user.id });

  if (error) {
    console.error("Create application failed:", error.message);
    return { error: SAVE_FAILED, values };
  }

  revalidatePath("/applications");
  redirect("/applications");
}

export async function updateApplication(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireUser();
  const values = readApplicationFormValues(formData);
  const id = parseApplicationId(formData.get("id"));
  if (!id) {
    return { error: NOT_FOUND, values };
  }

  const supabase = await createClient();
  const timeZone = await getUserTimeZone(supabase, user.id);

  const parsed = parseApplicationForm(formData, timeZone);
  if (!parsed.ok) {
    return { fieldErrors: parsed.fieldErrors, values };
  }

  const { data, error } = await supabase
    .from("applications")
    .update(parsed.row)
    .eq("id", id)
    .eq("user_id", user.id)
    .select("id");

  if (error) {
    console.error("Update application failed:", error.message);
    return { error: SAVE_FAILED, values };
  }
  if (!data || data.length === 0) {
    return { error: NOT_FOUND, values };
  }

  revalidatePath("/applications");
  redirect("/applications");
}

export async function updateApplicationStatus(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireUser();
  const id = parseApplicationId(formData.get("id"));
  if (!id) {
    return { error: NOT_FOUND };
  }

  const status = parseApplicationStatus(formData.get("status"));
  if (!status) {
    return { error: "Choose a valid status." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("applications")
    .update({ status })
    .eq("id", id)
    .eq("user_id", user.id)
    .select("id");

  if (error) {
    console.error("Update application status failed:", error.message);
    return { error: STATUS_FAILED };
  }
  if (!data || data.length === 0) {
    return { error: NOT_FOUND };
  }

  revalidatePath("/applications");
  revalidatePath("/applications/board");
  return {};
}

export async function deleteApplication(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireUser();
  const id = parseApplicationId(formData.get("id"));
  if (!id) {
    return { error: NOT_FOUND };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("applications")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id)
    .select("id");

  if (error) {
    console.error("Delete application failed:", error.message);
    return { error: DELETE_FAILED };
  }
  if (!data || data.length === 0) {
    return { error: NOT_FOUND };
  }

  revalidatePath("/applications");
  redirect("/applications");
}
