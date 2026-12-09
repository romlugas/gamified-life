const DAY_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const MS_PER_DAY = 86_400_000;
const MS_PER_HOUR = 3_600_000;

const formatters = new Map<string, Intl.DateTimeFormat>();

function formatterFor(timeZone: string): Intl.DateTimeFormat {
  let formatter = formatters.get(timeZone);
  if (!formatter) {
    // Throws a RangeError for an unknown IANA time zone.
    formatter = new Intl.DateTimeFormat("en-US", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      calendar: "gregory",
      numberingSystem: "latn",
    });
    formatters.set(timeZone, formatter);
  }
  return formatter;
}

/**
 * Game day (`YYYY-MM-DD`) of an instant: the local date, in `timeZone`, of
 * `instant - dayStartHour hours` (spec §1). `dayStartHour` is an integer 0-23.
 */
export function gameDay(instant: Date, timeZone: string, dayStartHour: number): string {
  if (!Number.isInteger(dayStartHour) || dayStartHour < 0 || dayStartHour > 23) {
    throw new RangeError(`dayStartHour must be an integer between 0 and 23, got ${dayStartHour}`);
  }
  const time = instant.getTime();
  if (Number.isNaN(time)) throw new RangeError("instant is an invalid Date");
  const shifted = new Date(time - dayStartHour * MS_PER_HOUR);
  const parts = Object.fromEntries(
    formatterFor(timeZone)
      .formatToParts(shifted)
      .map((p) => [p.type, p.value]),
  );
  return `${parts.year?.padStart(4, "0")}-${parts.month}-${parts.day}`;
}

function toUtcMs(day: string): number {
  const match = DAY_RE.exec(day);
  if (!match) throw new RangeError(`Invalid game day "${day}", expected YYYY-MM-DD`);
  const [year, month, date] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const ms = Date.UTC(year, month - 1, date);
  const check = new Date(ms);
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== date
  ) {
    throw new RangeError(`Invalid game day "${day}": no such calendar date`);
  }
  return ms;
}

function fromUtcMs(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

/** The game day before `day` (calendar arithmetic, no time zone). */
export function yesterday(day: string): string {
  return fromUtcMs(toUtcMs(day) - MS_PER_DAY);
}

/** Signed number of calendar days from `a` to `b` (`b - a`). */
export function daysBetween(a: string, b: string): number {
  return Math.round((toUtcMs(b) - toUtcMs(a)) / MS_PER_DAY);
}
