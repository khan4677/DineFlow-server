/** Parse YYYY-MM-DD as UTC midnight (calendar date, no timezone shift). */
export function parseDateOnly(dateStr) {
  const [y, m, d] = dateStr.split("T")[0].split("-").map(Number);
  if (!y || !m || !d) throw new Error("Invalid date");
  return new Date(Date.UTC(y, m - 1, d));
}

/** Inclusive UTC range for a calendar day (YYYY-MM-DD). */
export function getDayRangeUTC(dateStr) {
  const [y, m, d] = dateStr.split("T")[0].split("-").map(Number);
  if (!y || !m || !d) throw new Error("Invalid date");
  return {
    dayStart: new Date(Date.UTC(y, m - 1, d, 0, 0, 0, 0)),
    dayEnd: new Date(Date.UTC(y, m - 1, d, 23, 59, 59, 999)),
  };
}
