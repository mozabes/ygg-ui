/** Date helpers on plain `YYYY-MM-DD` strings, so values never carry a time zone. */

export type ISODate = string;

/** A Date as a `YYYY-MM-DD` string, in local time. */
export function toISO(d: Date): ISODate {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

/** A `YYYY-MM-DD` string as a local Date, or null if it is not one. */
export function fromISO(s: ISODate | undefined | null): Date | null {
  if (!s) return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (!m) return null;
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}

/**
 * A date the way people type it, as `YYYY-MM-DD`, or null. Takes ISO, numbers in the locale's order
 * (`3/10/2026` or `10.3.2026`) and month names (`10 Mar 2026`). Without a year it is `today`'s.
 */
export function parseDate(text: string, locale?: string, today = new Date()): ISODate | null {
  const t = text.trim().toLowerCase();
  const check = (y: number, m: number, d: number) => {
    const full = y < 100 ? 2000 + y : y;
    const out = new Date(full, m - 1, d);
    return out.getFullYear() === full && out.getMonth() === m - 1 && out.getDate() === d ? toISO(out) : null;
  };
  const iso = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/.exec(t);
  if (iso) return check(Number(iso[1]), Number(iso[2]), Number(iso[3]));

  const numbers = (t.match(/\d+/g) ?? []).map(Number);
  // A word that starts like a month, long or short: "mar", "march", "märz".
  const words = t.match(/\p{L}+/gu) ?? [];
  const named = [locale, 'en'].flatMap((l) => {
    const format = new Intl.DateTimeFormat(l, { month: 'long' });
    return Array.from({ length: 12 }, (_, i) => ({ m: i + 1, name: format.format(new Date(2023, i, 1)).toLowerCase() }));
  });
  const month = words.filter((w) => w.length >= 3).map((w) => named.find(({ name }) => name.startsWith(w))?.m).find(Boolean);
  if (month) {
    const yearAt = numbers.findIndex((n) => n > 31);
    const [day] = numbers.filter((_, i) => i !== yearAt);
    if (day === undefined || numbers.length > 2) return null;
    const year = yearAt >= 0 ? numbers[yearAt] : (numbers[1] ?? today.getFullYear());
    return check(year, month, day);
  }
  if (words.length || numbers.length < 2 || numbers.length > 3) return null;
  const order = new Intl.DateTimeFormat(locale).formatToParts(today).map((p) => p.type).filter((p) => p === 'year' || p === 'month' || p === 'day');
  const used = numbers.length === 2 ? order.filter((p) => p !== 'year') : order;
  const part = (p: 'year' | 'month' | 'day') => numbers[used.indexOf(p)];
  return check(part('year') ?? today.getFullYear(), part('month'), part('day'));
}

/** A new Date `n` days after `d`. */
export function addDays(d: Date, n: number) {
  const out = new Date(d);
  out.setDate(out.getDate() + n);
  return out;
}

/** A new Date `n` months after `d`, keeping the day where the month has it. */
export function addMonths(d: Date, n: number) {
  const out = new Date(d.getFullYear(), d.getMonth() + n, 1);
  // Keep the day where possible (Jan 31 + 1 month -> Feb 28/29).
  const last = new Date(out.getFullYear(), out.getMonth() + 1, 0).getDate();
  out.setDate(Math.min(d.getDate(), last));
  return out;
}

/** Whether two dates fall on the same calendar day. */
export const sameDay = (a: Date | null, b: Date | null) => !!a && !!b && toISO(a) === toISO(b);

/** A `YYYY-MM-DD` string as readable text. Options replace the default `{ dateStyle: 'medium' }`. */
export function formatDate(iso: ISODate | undefined, locale?: string, opts: Intl.DateTimeFormatOptions = { dateStyle: 'medium' }) {
  const d = fromISO(iso);
  return d ? new Intl.DateTimeFormat(locale, opts).format(d) : '';
}
