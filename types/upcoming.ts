import type { RoundType } from "@/types/round";

type UpcomingBase = {
  applicationId: string;
  company: string;
  role: string;
  /** UTC ISO timestamp. */
  at: string;
};

export type UpcomingDeadline = UpcomingBase & {
  kind: "deadline";
};

export type UpcomingRound = UpcomingBase & {
  kind: "round";
  roundId: string;
  roundType: RoundType;
};

/** A deadline or a scheduled interview round that is still relevant. */
export type UpcomingItem = UpcomingDeadline | UpcomingRound;
