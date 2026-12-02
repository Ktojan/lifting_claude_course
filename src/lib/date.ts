const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/** Today as YYYY-MM-DD (UTC). */
export function todayString(): string {
  return new Date().toISOString().slice(0, 10);
}

/** Returns the value if it is a real YYYY-MM-DD date, otherwise null. */
export function parseDateParam(value: string | undefined): string | null {
  if (!value || !DATE_RE.test(value)) return null;
  const d = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== value) {
    return null;
  }
  return value;
}

/** Half-open [start, end) UTC range covering the given YYYY-MM-DD day. */
export function dayRange(date: string): { start: Date; end: Date } {
  const start = new Date(`${date}T00:00:00Z`);
  const end = new Date(start);
  end.setUTCDate(end.getUTCDate() + 1);
  return { start, end };
}
