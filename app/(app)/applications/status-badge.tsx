import { STATUS_BADGE_CLASSES, STATUS_LABELS } from "@/lib/application-status";
import type { ApplicationStatus } from "@/types/application";

export function StatusBadge({ status }: { status: ApplicationStatus }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_BADGE_CLASSES[status]}`}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}
