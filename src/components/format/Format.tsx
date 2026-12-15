import { useEffect, useState } from 'react';
import { fromISO } from '../calendar/dates';

/**
 * Locale-aware formatting components on the browser's Intl APIs. Each renders plain text
 * (FormatDate / RelativeTime render a <time> with a machine-readable dateTime).
 */

/** A `YYYY-MM-DD` string is that day where the reader is; `new Date()` would read it as UTC midnight. */
const toDate = (value: Date | string | number) => (typeof value === 'string' && fromISO(value)) || new Date(value);

export interface FormatNumberProps extends Intl.NumberFormatOptions {
  /** The number. */
  value: number;
  /** Language tag, e.g. `en-GB`. Default: the browser's. */
  locale?: string;
}

/** `<FormatNumber value={1234.5} style="currency" currency="USD" />` → $1,234.50 */
export function FormatNumber({ value, locale, ...options }: FormatNumberProps) {
  return <>{new Intl.NumberFormat(locale, options).format(value)}</>;
}

export interface FormatDateProps extends Intl.DateTimeFormatOptions {
  /** A `Date`, a timestamp, or a date string. */
  value: Date | string | number;
  /** Language tag, e.g. `en-GB`. Default: the browser's. */
  locale?: string;
}

/** Defaults to `dateStyle: 'medium'` when no other options are given. */
export function FormatDate({ value, locale, ...options }: FormatDateProps) {
  const d = toDate(value);
  if (Number.isNaN(d.getTime())) return null;
  const opts = Object.keys(options).length ? options : { dateStyle: 'medium' as const };
  return <time dateTime={typeof value === 'string' && fromISO(value) ? value : d.toISOString()}>{new Intl.DateTimeFormat(locale, opts).format(d)}</time>;
}

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ['year', 31536000],
  ['month', 2592000],
  ['week', 604800],
  ['day', 86400],
  ['hour', 3600],
  ['minute', 60],
  ['second', 1],
];

/** Text such as "3 hours ago" or "in 2 days". */
export function relativeTime(value: Date | string | number, locale?: string, now = Date.now()) {
  const seconds = (toDate(value).getTime() - now) / 1000;
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
  for (const [unit, size] of UNITS) {
    if (Math.abs(seconds) >= size || unit === 'second') return rtf.format(Math.round(seconds / size), unit);
  }
  return '';
}

export interface RelativeTimeProps {
  /** A `Date`, a timestamp, or a date string. */
  value: Date | string | number;
  /** Language tag, e.g. `en-GB`. Default: the browser's. */
  locale?: string;
  /** Re-render every N ms so "a minute ago" stays true. 0 disables. Default 60 s. */
  refresh?: number;
}

/** "3 hours ago", "in 2 days". The full date is in the title. */
export function RelativeTime({ value, locale, refresh = 60000 }: RelativeTimeProps) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!refresh) return;
    const id = setInterval(() => setNow(Date.now()), refresh);
    return () => clearInterval(id);
  }, [refresh]);
  const d = toDate(value);
  if (Number.isNaN(d.getTime())) return null;
  return (
    <time dateTime={d.toISOString()} title={new Intl.DateTimeFormat(locale, { dateStyle: 'full', timeStyle: 'short' }).format(d)}>
      {relativeTime(d, locale, now)}
    </time>
  );
}

export interface FormatBytesProps {
  /** Number of bytes. */
  value: number;
  /** Language tag, e.g. `en-GB`. Default: the browser's. */
  locale?: string;
  /** 1000 (kB, MB — SI) or 1024 (KiB-style, labelled KB, MB). Default 1024. */
  base?: 1000 | 1024;
  /** Most decimals shown. */
  maximumFractionDigits?: number;
}

/** A byte count as text such as "1.5 MB". */
export function formatBytes(value: number, { locale, base = 1024, maximumFractionDigits = 1 }: Omit<FormatBytesProps, 'value'> = {}) {
  const units = ['byte', 'kilobyte', 'megabyte', 'gigabyte', 'terabyte', 'petabyte'];
  let i = 0;
  let n = value;
  while (Math.abs(n) >= base && i < units.length - 1) {
    n /= base;
    i++;
  }
  return new Intl.NumberFormat(locale, { style: 'unit', unit: units[i], unitDisplay: 'short', maximumFractionDigits: i ? maximumFractionDigits : 0 }).format(n);
}

/** `<FormatBytes value={1536} />` → 1.5 kB */
export function FormatBytes({ value, ...options }: FormatBytesProps) {
  return <>{formatBytes(value, options)}</>;
}
