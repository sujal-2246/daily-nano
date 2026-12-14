/** Daily puzzle selection is UTC-only; DST and local calendars never matter. */
export const utcDateKey = (d: Date): string => d.toISOString().slice(0, 10);
export const nextResetAt = (d: Date): string =>
  new Date(
    Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1),
  ).toISOString();
