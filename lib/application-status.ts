import type { ApplicationStatus } from "@/types/application";

export const STATUS_LABELS: Record<ApplicationStatus, string> = {
  wishlist: "Wishlist",
  applied: "Applied",
  oa: "Online assessment",
  interview: "Interview",
  offer: "Offer",
  rejected: "Rejected",
};

export const STATUS_BADGE_CLASSES: Record<ApplicationStatus, string> = {
  wishlist:
    "bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200",
  applied:
    "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-200",
  oa: "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200",
  interview:
    "bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-200",
  offer: "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-200",
  rejected: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200",
};
