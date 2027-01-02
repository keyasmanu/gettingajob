import Link from "next/link";

import {
  hasActiveFilters,
  SEARCH_MAX_LENGTH,
  type ApplicationFilters,
} from "@/lib/application-filters";
import { STATUS_LABELS } from "@/lib/application-status";
import { APPLICATION_STATUSES } from "@/types/application";

import { authFieldClass } from "../../(auth)/field-styles";
import { primaryLinkClass, secondaryLinkClass } from "./link-styles";

type FilterBarProps = {
  filters: ApplicationFilters;
  companies: string[];
};

/** A plain GET form, so the filters live in the URL and need no client code. */
export function FilterBar({ filters, companies }: FilterBarProps) {
  return (
    <form
      // Remounts the inputs when the URL changes, so Clear also empties them.
      key={JSON.stringify(filters)}
      action="/applications"
      role="search"
      aria-label="Filter applications"
      className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_auto] lg:items-end"
    >
      <div className="min-w-0 sm:col-span-2 lg:col-span-1">
        <label htmlFor="filter-q" className="text-sm font-medium">
          Search
        </label>
        <input
          id="filter-q"
          name="q"
          type="search"
          maxLength={SEARCH_MAX_LENGTH}
          defaultValue={filters.q}
          placeholder="Company, role or notes"
          className={authFieldClass}
        />
      </div>
      <div className="min-w-0">
        <label htmlFor="filter-status" className="text-sm font-medium">
          Status
        </label>
        <select
          id="filter-status"
          name="status"
          defaultValue={filters.status}
          className={authFieldClass}
        >
          <option value="">All statuses</option>
          {APPLICATION_STATUSES.map((status) => (
            <option key={status} value={status}>
              {STATUS_LABELS[status]}
            </option>
          ))}
        </select>
      </div>
      <div className="min-w-0">
        <label htmlFor="filter-company" className="text-sm font-medium">
          Company
        </label>
        <select
          id="filter-company"
          name="company"
          defaultValue={filters.company}
          className={authFieldClass}
        >
          <option value="">All companies</option>
          {companies.map((company) => (
            <option key={company} value={company}>
              {company}
            </option>
          ))}
        </select>
      </div>
      <div className="flex gap-2 sm:col-span-2 lg:col-span-1">
        <button type="submit" className={primaryLinkClass}>
          Apply
        </button>
        {hasActiveFilters(filters) ? (
          <Link href="/applications" className={secondaryLinkClass}>
            Clear
          </Link>
        ) : null}
      </div>
    </form>
  );
}
