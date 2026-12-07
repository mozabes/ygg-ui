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
