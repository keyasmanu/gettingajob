import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { parseApplicationId } from "@/lib/applications";
import { requireUser } from "@/lib/auth";
import { getUserTimeZone } from "@/lib/profile";
import { parseRoundId, ROUND_COLUMNS } from "@/lib/rounds";
import { createClient } from "@/lib/supabase/server";
import { utcToLocalDateTimeInput } from "@/lib/timezone";
import type { Round, RoundFormValues } from "@/types/round";

import { updateRound } from "../../actions";
import { DeleteRoundForm } from "../../delete-round-form";
import { RoundForm } from "../../round-form";

export const metadata: Metadata = {
  title: "Edit round | Placement Tracker",
};

type PageProps = {
  params: Promise<{ id: string; roundId: string }>;
};

export default function EditRoundPage({ params }: PageProps) {
  return (
    <section>
      <h1 className="text-2xl font-semibold">Edit round</h1>
      <Suspense
        fallback={
          <p className="mt-6 text-sm text-zinc-500 dark:text-zinc-400">Loading the round…</p>
        }
      >
        <EditRoundData params={params} />
      </Suspense>
    </section>
  );
}

async function EditRoundData({ params }: PageProps) {
  const { id, roundId } = await params;
  const user = await requireUser();
  const applicationId = parseApplicationId(id);
  const parsedRoundId = parseRoundId(roundId);
  if (!applicationId || !parsedRoundId) {
    notFound();
  }

  const supabase = await createClient();
  const timeZone = await getUserTimeZone(supabase, user.id);

  const { data, error } = await supabase
    .from("rounds")
    .select(ROUND_COLUMNS)
    .eq("id", parsedRoundId)
    .eq("application_id", applicationId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) {
    console.error("Load round failed:", error.message);
    throw new Error("Could not load the round.");
  }
  if (!data) {
    notFound();
  }

  const round = data as Round;
  const initial: RoundFormValues = {
    type: round.type,
    scheduledLocal: round.scheduled_at
      ? utcToLocalDateTimeInput(round.scheduled_at, timeZone)
      : "",
    status: round.status,
    notes: round.notes ?? "",
  };

  return (
    <>
      <RoundForm
        action={updateRound}
        initial={initial}
        submitLabel="Save changes"
        applicationId={applicationId}
        roundId={round.id}
        cancelHref={`/applications/${applicationId}`}
      />
      <div className="mt-10 border-t border-zinc-200 pt-6 dark:border-zinc-800">
        <DeleteRoundForm
          applicationId={applicationId}
          roundId={round.id}
        />
      </div>
    </>
  );
}
