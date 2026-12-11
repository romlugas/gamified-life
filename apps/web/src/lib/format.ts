/** fr-FR formatting (design-system.md section 2): narrow no-break space thousands, real minus sign. */
const numberFormat = new Intl.NumberFormat("fr-FR");

export function formatNumber(value: number): string {
  return numberFormat.format(value).replace("-", "−");
}

/** `+50`, `−300`, `0`. */
export function formatSigned(value: number): string {
  if (value > 0) return `+${formatNumber(value)}`;
  return formatNumber(value);
}

const dateFormat = new Intl.DateTimeFormat("fr-FR", { weekday: "short", day: "numeric", month: "short" });
const dateYearFormat = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", year: "numeric" });

/** `mer. 9 déc.` in the current year, `9 déc. 2026` otherwise. */
export function formatDate(date: Date, now: Date = new Date()): string {
  return date.getFullYear() === now.getFullYear() ? dateFormat.format(date) : dateYearFormat.format(date);
}

/** `10:42` in the given time zone (the server's `TZ`, so server and browser render the same text). */
export function formatTime(iso: string, timeZone: string): string {
  return new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone }).format(new Date(iso));
}

const dayFormat = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short" });

/** `10 déc.` in the current year, `12 avr. 2027` otherwise (no weekday: for "Terminée le …" and deadlines). */
export function formatDay(date: Date, now: Date = new Date()): string {
  return date.getFullYear() === now.getFullYear() ? dayFormat.format(date) : dateYearFormat.format(date);
}

/**
 * Shortens a long name in the middle (`Persistance QA … longue 01`) so the end, where similar names
 * differ, stays visible. Names up to `max` characters are returned unchanged.
 */
export function shortenMiddle(name: string, max: number): string {
  const text = name.trim();
  const chars = Array.from(text);
  if (chars.length <= max) return text;
  const budget = max - 2; // room for the ellipsis and its space
  const tailLen = Math.ceil(budget * 0.45);
  let tail = chars.slice(chars.length - tailLen).join("");
  const firstSpace = tail.indexOf(" ");
  if (firstSpace > 0 && firstSpace < tail.length - 1) tail = tail.slice(firstSpace + 1); // start the end on a whole word
  let head = chars.slice(0, budget - Array.from(tail).length).join("");
  const lastSpace = head.lastIndexOf(" ");
  if (lastSpace > head.length / 2) head = head.slice(0, lastSpace);
  return `${head.trimEnd()}… ${tail.trimStart()}`;
}
