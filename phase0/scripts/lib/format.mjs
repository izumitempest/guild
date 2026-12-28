/* Date and number formatting. All sample data uses calendar dates (YYYY-MM-DD)
   and the build treats them as UTC so the output does not depend on the
   machine's timezone. Relative labels are computed against each project's
   as_of date so builds are reproducible. */

const DAY_MS = 24 * 60 * 60 * 1000;

/** 'YYYY-MM-DD' -> Date at UTC noon. Throws on anything else. */
export function parseDate(value, field = 'date') {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value ?? '')) {
    throw new Error(`${field}: expected YYYY-MM-DD, got ${JSON.stringify(value)}`);
  }
  const date = new Date(`${value}T12:00:00Z`);
  // JavaScript rolls impossible dates forward instead of rejecting them
  // (2026-02-30 becomes 2 March), so compare the round trip.
  if (Number.isNaN(date.getTime()) || isoDate(date) !== value) {
    throw new Error(`${field}: not a real calendar date: ${value}`);
  }
  return date;
}

const DAY = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});
const MONTH = new Intl.DateTimeFormat('en-GB', { month: 'long', timeZone: 'UTC' });
const MONTH_SHORT = new Intl.DateTimeFormat('en-GB', { month: 'short', timeZone: 'UTC' });
const YEAR = new Intl.DateTimeFormat('en-GB', { year: 'numeric', timeZone: 'UTC' });

/** 2 Nov 2026 */
export function formatDay(date) {
  return DAY.format(date);
}

/** November */
export function formatMonth(date) {
  return MONTH.format(date);
}

/** Nov */
export function formatMonthShort(date) {
  return MONTH_SHORT.format(date);
}

/** 2 Nov */
export function formatDayAndMonth(date) {
  return `${date.getUTCDate()} ${formatMonthShort(date)}`;
}

/** 2026 */
export function formatYear(date) {
  return YEAR.format(date);
}

/** Whole days from a to b (b later than a gives a positive number). */
export function daysBetween(a, b) {
  return Math.round((b - a) / DAY_MS);
}

/**
 * Relative label for a date compared with asOf: "today", "yesterday",
 * "3 days ago", "2 weeks ago", "5 months ago", "over a year ago".
 */
export function relativeTime(date, asOf) {
  const days = daysBetween(date, asOf);
  if (days < 0) {
    throw new Error(`date ${formatDay(date)} is after the as_of date ${formatDay(asOf)}`);
  }
  if (days === 0) return 'today';
  if (days === 1) return 'yesterday';
  if (days < 14) return `${days} days ago`;
  if (days < 60) {
    const weeks = Math.round(days / 7);
    return `${weeks} ${weeks === 1 ? 'week' : 'weeks'} ago`;
  }
  if (days < 365) {
    const months = Math.round(days / 30);
    return `${months} ${months === 1 ? 'month' : 'months'} ago`;
  }
  const years = Math.floor(days / 365);
  return `${years} ${years === 1 ? 'year' : 'years'} ago`;
}

/** 1274 -> "1,274" */
export function formatCount(value) {
  return Number(value).toLocaleString('en-GB');
}

/** ISO-ish date string for <time datetime>. */
export function isoDate(date) {
  return date.toISOString().slice(0, 10);
}
