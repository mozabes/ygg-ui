import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { ChevronLeftIcon, ChevronRightIcon } from '../../internal/icons';
import { useControllableState } from '../../hooks/useControllableState';
import { addDays, addMonths, fromISO, sameDay, toISO, type ISODate } from './dates';
import styles from './Calendar.module.css';

export interface DateRange {
  start: ISODate;
  end: ISODate;
}

interface CommonProps {
  min?: ISODate;
  max?: ISODate;
  isDateDisabled?: (date: ISODate) => boolean;
  /** 0 = Sunday … 6 = Saturday. */
  weekStartsOn?: number;
  /** BCP 47 locale for month and weekday names. */
  locale?: string;
  /** Focus the selected (or today's) day on mount. */
  autoFocus?: boolean;
  /** Content under a day's number, e.g. a status dot. Treat it as decoration and say what it means in `dayLabel`. */
  renderDay?: (date: ISODate) => ReactNode;
  /** Words added to a day's accessible name after its full date, e.g. "2 matches". */
  dayLabel?: (date: ISODate) => string | undefined;
  /** Stretch to the container's width with square days: a month view rather than a picker. */
  fill?: boolean;
}

type SingleProps = CommonProps & {
  mode?: 'single';
  value?: ISODate;
  defaultValue?: ISODate;
  onChange?: (value: ISODate) => void;
};

type RangeProps = CommonProps & {
  mode: 'range';
  value?: DateRange | null;
  defaultValue?: DateRange | null;
  onChange?: (value: DateRange) => void;
};

export type CalendarProps = Omit<PropsOf<'div'>, 'onChange' | 'defaultValue'> & (SingleProps | RangeProps);

/**
 * A month grid. Arrows move a day / week, PageUp/PageDown a month (Shift: a year),
 * Home/End the start / end of the week, Enter or Space selects.
 */
export function Calendar(props: CalendarProps) {
  const {
    mode = 'single',
    value,
    defaultValue,
    onChange,
    min,
    max,
    isDateDisabled,
    weekStartsOn = 0,
    locale,
    autoFocus = false,
    renderDay,
    dayLabel,
    fill = false,
    className,
    ...rest
  } = props;

  const [single, setSingle] = useControllableState<ISODate>({
    value: mode === 'single' ? (value as ISODate | undefined) : undefined,
    defaultValue: mode === 'single' ? ((defaultValue as ISODate | undefined) ?? '') : '',
    onChange: mode === 'single' ? (onChange as ((v: ISODate) => void) | undefined) : undefined,
  });
  const [range, setRange] = useControllableState<DateRange | null>({
    value: mode === 'range' ? (value as DateRange | null | undefined) : undefined,
    defaultValue: mode === 'range' ? ((defaultValue as DateRange | null | undefined) ?? null) : null,
    onChange: mode === 'range' ? (onChange as ((v: DateRange | null) => void) | undefined) : undefined,
  });
  // First click of a range picks the start; the second the end.
  const [pendingStart, setPendingStart] = useState<Date | null>(null);
  const [hovered, setHovered] = useState<Date | null>(null);

  const selected = fromISO(mode === 'single' ? single : range?.start);
  const [focus, setFocus] = useState<Date>(() => selected ?? new Date());
  const grid = useRef<HTMLDivElement>(null);
  const today = new Date();
  const minD = fromISO(min);
  const maxD = fromISO(max);

  const disabled = (d: Date) =>
    (!!minD && d < minD) || (!!maxD && d > maxD) || (!!isDateDisabled && isDateDisabled(toISO(d)));

  const monthLabel = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(focus);
  const fullDate = new Intl.DateTimeFormat(locale, { dateStyle: 'full' });
  const weekdays = useMemo(() => {
    const fmt = new Intl.DateTimeFormat(locale, { weekday: 'short' });
    const long = new Intl.DateTimeFormat(locale, { weekday: 'long' });
    // 2023-01-01 was a Sunday.
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(2023, 0, 1 + ((i + weekStartsOn) % 7));
      return { short: fmt.format(d).slice(0, 2), long: long.format(d) };
    });
  }, [locale, weekStartsOn]);

  const weeks = useMemo(() => {
    const first = new Date(focus.getFullYear(), focus.getMonth(), 1);
    const start = addDays(first, -((first.getDay() - weekStartsOn + 7) % 7));
    return Array.from({ length: 6 }, (_, w) => Array.from({ length: 7 }, (_, d) => addDays(start, w * 7 + d)));
  }, [focus, weekStartsOn]);

  const shouldFocus = useRef(autoFocus);
  useEffect(() => {
    if (!shouldFocus.current) return;
    grid.current?.querySelector<HTMLElement>(`[data-date="${toISO(focus)}"]`)?.focus();
  }, [focus]);

  const choose = (d: Date) => {
    if (disabled(d)) return;
    setFocus(d);
    if (mode === 'single') {
      setSingle(toISO(d));
      return;
    }
    if (!pendingStart) {
      setPendingStart(d);
      return;
    }
    const [a, b] = d < pendingStart ? [d, pendingStart] : [pendingStart, d];
    setRange({ start: toISO(a), end: toISO(b) });
    setPendingStart(null);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const dow = (focus.getDay() - weekStartsOn + 7) % 7;
    const next =
      e.key === 'ArrowLeft' ? addDays(focus, -1)
      : e.key === 'ArrowRight' ? addDays(focus, 1)
      : e.key === 'ArrowUp' ? addDays(focus, -7)
      : e.key === 'ArrowDown' ? addDays(focus, 7)
      : e.key === 'PageUp' ? addMonths(focus, e.shiftKey ? -12 : -1)
      : e.key === 'PageDown' ? addMonths(focus, e.shiftKey ? 12 : 1)
      : e.key === 'Home' ? addDays(focus, -dow)
      : e.key === 'End' ? addDays(focus, 6 - dow)
      : null;
    if (next) {
      e.preventDefault();
      shouldFocus.current = true;
      setFocus(next);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      choose(focus);
    }
  };

  const rangeStart = pendingStart ?? fromISO(range?.start);
  const rangeEnd = pendingStart ? hovered : fromISO(range?.end);
  const [lo, hi] = rangeStart && rangeEnd && rangeEnd < rangeStart ? [rangeEnd, rangeStart] : [rangeStart, rangeEnd];

  return (
    <div {...rest} className={cx(styles.calendar, fill && styles.fill, className)}>
      <div className={styles.header}>
        <button type="button" className={styles.nav} aria-label="Previous month" onClick={() => setFocus(addMonths(focus, -1))}>
          <ChevronLeftIcon />
        </button>
        <span className={styles.month} aria-live="polite">
          {monthLabel}
        </span>
        <button type="button" className={styles.nav} aria-label="Next month" onClick={() => setFocus(addMonths(focus, 1))}>
          <ChevronRightIcon />
        </button>
      </div>
      <div ref={grid} role="grid" aria-label={monthLabel} className={styles.grid} onKeyDown={onKeyDown}>
        <div role="row" className={styles.row}>
          {weekdays.map((w) => (
            <span key={w.long} role="columnheader" aria-label={w.long} className={styles.weekday}>
              {w.short}
            </span>
          ))}
        </div>
        {weeks.map((week, i) => (
          <div key={i} role="row" className={styles.row}>
            {week.map((d) => {
              const iso = toISO(d);
              const outside = d.getMonth() !== focus.getMonth();
              const isSel = mode === 'single' ? sameDay(d, selected) : sameDay(d, lo) || sameDay(d, hi);
              const inRange = mode === 'range' && !!lo && !!hi && d > lo && d < hi;
              const extra = dayLabel?.(iso);
              return (
                <button
                  key={iso}
                  type="button"
                  role="gridcell"
                  data-date={iso}
                  aria-label={extra ? `${fullDate.format(d)}, ${extra}` : undefined}
                  tabIndex={sameDay(d, focus) ? 0 : -1}
                  aria-selected={isSel || inRange}
                  aria-current={sameDay(d, today) ? 'date' : undefined}
                  aria-disabled={disabled(d) || undefined}
                  className={cx(
                    styles.day,
                    renderDay && styles.rich,
                    outside && styles.outside,
                    isSel && styles.selected,
                    inRange && styles.inRange,
                    mode === 'range' && sameDay(d, lo) && styles.rangeStart,
                    mode === 'range' && sameDay(d, hi) && styles.rangeEnd,
                    sameDay(d, today) && styles.today,
                  )}
                  onClick={() => choose(d)}
                  onPointerEnter={() => mode === 'range' && pendingStart && setHovered(d)}
                  onFocus={() => {
                    // Not for a neighbouring month's day: turning the page on mousedown would
                    // move the button before its click arrives. The click selects and turns it.
                    if (!outside && !sameDay(d, focus)) setFocus(d);
                  }}
                >
                  {d.getDate()}
                  {renderDay?.(iso)}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
