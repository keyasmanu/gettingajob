import "server-only";

import type { User } from "@supabase/supabase-js";
import { io } from "next/cache";
import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";

/** Returns the logged-in user, or sends the visitor to the login page. */
export async function requireUser(): Promise<User> {
  // Supabase reads the clock to check the session, so wait for a real request.
  await io();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return user;
}
