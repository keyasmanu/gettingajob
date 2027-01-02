import { z } from "zod";

import { APPLICATION_STATUSES, type Application } from "@/types/application";

export const SEARCH_MAX_LENGTH = 100;

/** Raw values from the URL. A repeated parameter arrives as an array. */
export type FilterSearchParams = {
  q?: string | string[];
  status?: string | string[];
  company?: string | string[];
};

const filterSchema = z.object({
  q: z.string().trim().max(SEARCH_MAX_LENGTH).catch(""),
  status: z.enum(APPLICATION_STATUSES).or(z.literal("")).catch(""),
  company: z.string().trim().max(150).catch(""),
});

/** An empty string means that filter is off. */
export type ApplicationFilters = z.infer<typeof filterSchema>;

/** Ignores case, so "google" and "Google" count as one company. */
function normalize(value: string): string {
  return value.trim().toLowerCase();
}

/** Lists each company once, sorted by name. */
export function listCompanies(applications: Application[]): string[] {
  const companies = new Map<string, string>();
  for (const { company } of applications) {
    const key = normalize(company);
    if (!companies.has(key)) {
      companies.set(key, company);
    }
  }
  return [...companies.values()].sort((a, b) => a.localeCompare(b));
}

/** Reads the filters from the URL. Invalid or unknown values are ignored. */
export function parseApplicationFilters(
  params: FilterSearchParams,
  companies: string[],
): ApplicationFilters {
  const filters = filterSchema.parse({
    q: params.q,
    status: params.status,
    company: params.company,
  });
  const company = companies.find(
    (name) => normalize(name) === normalize(filters.company),
  );
  return { ...filters, company: company ?? "" };
}

export function hasActiveFilters(filters: ApplicationFilters): boolean {
  return Boolean(filters.q || filters.status || filters.company);
}

/** Every search word must appear in the company, role or notes. */
export function filterApplications(
  applications: Application[],
  filters: ApplicationFilters,
): Application[] {
  const words = normalize(filters.q).split(/\s+/).filter(Boolean);
  const company = normalize(filters.company);

  return applications.filter((application) => {
    if (filters.status && application.status !== filters.status) {
      return false;
    }
    if (company && normalize(application.company) !== company) {
      return false;
    }
    const text = normalize(
      [application.company, application.role, application.notes ?? ""].join("\n"),
    );
    return words.every((word) => text.includes(word));
  });
}
