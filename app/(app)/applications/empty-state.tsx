import Link from "next/link";

import { primaryLinkClass } from "./link-styles";

/** Shown when the user has no applications yet. */
export function EmptyApplications() {
  return (
    <div className="mt-6 rounded-xl border border-dashed border-zinc-300 p-8 text-center dark:border-zinc-700">
      <h2 className="text-lg font-semibold">Add your first application</h2>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        Track a company and role, then add deadlines and interview rounds.
      </p>
      <Link href="/applications/new" className={`mt-4 ${primaryLinkClass}`}>
        Add application
      </Link>
    </div>
  );
}
