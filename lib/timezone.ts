export const DEFAULT_TIMEZONE = "Asia/Kolkata";

export const LOCAL_DATE_TIME =
  /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/;

export function isValidTimeZone(timeZone: string): boolean {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone });
    return true;
  } catch {
    return false;
  }
}

type WallParts = {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
};

/** Wall-clock parts of an instant in a timezone. */
function wallParts(instantMs: number, timeZone: string): WallParts {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(new Date(instantMs));

  const get = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value ?? "0");

  return {
    year: get("year"),
    month: get("month"),
    day: get("day"),
    hour: get("hour"),
    minute: get("minute"),
    second: get("second"),
  };
}

/** Wall-clock parts packed as a UTC timestamp. */
function wallTimeAt(instantMs: number, timeZone: string): number {
  const parts = wallParts(instantMs, timeZone);
  return Date.UTC(
    parts.year,
    parts.month - 1,
    parts.day,
    parts.hour,
    parts.minute,
    parts.second,
  );
}

/**
 * Converts a local date-time string ("YYYY-MM-DDTHH:mm") in the given timezone
 * to the correct UTC instant. Returns null when the value is not a real local
 * time in that timezone (for example, a time skipped by daylight saving).
 */
export function localDateTimeToUtc(
  local: string,
  timeZone: string,
): Date | null {
  const match = LOCAL_DATE_TIME.exec(local.trim());
  if (!match) {
    return null;
  }

  const [, year, month, day, hour, minute, second = "00"] = match;
  const wall = Date.UTC(
    Number(year),
    Number(month) - 1,
    Number(day),
    Number(hour),
    Number(minute),
    Number(second),
  );

  // Reject impossible calendar values such as 2026-02-30 or 10:00:60.
  const check = new Date(wall);
  if (
    check.getUTCFullYear() !== Number(year) ||
    check.getUTCMonth() !== Number(month) - 1 ||
    check.getUTCDate() !== Number(day) ||
    check.getUTCHours() !== Number(hour) ||
    check.getUTCMinutes() !== Number(minute) ||
    check.getUTCSeconds() !== Number(second)
  ) {
    return null;
  }

  // The timezone offset depends on the instant, so refine twice.
  let instant = wall;
  for (let i = 0; i < 2; i += 1) {
    instant = wall - (wallTimeAt(instant, timeZone) - instant);
  }

  if (wallTimeAt(instant, timeZone) !== wall) {
    return null;
  }
  return new Date(instant);
}

/**
 * Whole calendar days between now and a stored UTC timestamp, counted in the
 * given timezone. Same day is 0, tomorrow is 1, yesterday is -1.
 */
export function calendarDayDifference(
  iso: string,
  nowMs: number,
  timeZone: string,
): number | null {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return null;
  }
  const dayNumber = (ms: number) => {
    const { year, month, day } = wallParts(ms, timeZone);
    return Date.UTC(year, month - 1, day) / 86_400_000;
  };
  return dayNumber(date.getTime()) - dayNumber(nowMs);
}

/** Formats a stored UTC timestamp for display in the user's timezone. */
export function formatInTimeZone(iso: string, timeZone: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  return new Intl.DateTimeFormat("en-GB", {
    timeZone,
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

/** Converts a stored UTC timestamp to a "YYYY-MM-DDTHH:mm" value for datetime-local inputs. */
export function utcToLocalDateTimeInput(iso: string, timeZone: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  const { year, month, day, hour, minute } = wallParts(
    date.getTime(),
    timeZone,
  );
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${year}-${pad(month)}-${pad(day)}T${pad(hour)}:${pad(minute)}`;
}
