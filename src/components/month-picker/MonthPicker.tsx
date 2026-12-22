import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { cx } from '../../internal/cx';
import { HiddenValue } from '../../internal/HiddenValue';
import { ChevronLeftIcon, ChevronRightIcon } from '../../internal/icons';
import { warn } from '../../internal/warn';
import { useControllableState } from '../../hooks/useControllableState';
import calendar from '../calendar/Calendar.module.css';
import { PickerShell, type ButtonProps, type PickerBase } from '../date-picker/PickerShell';
import styles from './MonthPicker.module.css';

export type MonthPickerProps = ButtonProps &
  Omit<PickerBase, 'min' | 'max' | 'isDateDisabled' | 'weekStartsOn'> & {
    /** `YYYY-MM` (controlled); `''` for none. */
    value?: string;
    /** Month at first, when uncontrolled. */
    defaultValue?: string;
    /** Fires with `YYYY-MM`, or `''` when cleared. */
    onChange?: (value: string) => void;
    /** First month that can be chosen, `YYYY-MM`. */
    min?: string;
    /** Last month that can be chosen, `YYYY-MM`. */
    max?: string;
    /** Add a button that empties it. */
    clearable?: boolean;
    /** Form field name; submits `YYYY-MM`. */
    name?: string;
  };

/** Months since year 0, so stepping is arithmetic. */
const toIndex = (month: string) => {
  const m = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(month);
  return m ? Number(m[1]) * 12 + Number(m[2]) - 1 : null;
};
const fromIndex = (i: number) => `${String(Math.floor(i / 12)).padStart(4, '0')}-${String((i % 12) + 1).padStart(2, '0')}`;

/**
 * Picks a month of a year: a report, a card's expiry. (`<input type="month">` is a plain text box in
 * Firefox and Safari.) `ref` and native props go to the button.
 *
 * Parts (`data-slot`): `month-picker`, `month-picker-label`, `month-picker-control`,
 * `month-picker-trigger`, `month-picker-clear`, `month-picker-panel`, `month-picker-help`,
 * `month-picker-error`.
 */
export function MonthPicker({
  value,
  defaultValue = '',
  onChange,
  label,
  helpText,
  error,
  required,
  placeholder = 'Select a month',
  min,
  max,
  locale,
  size = 'medium',
  format = { month: 'long', year: 'numeric' },
  clearable = false,
  form,
  ...native
}: MonthPickerProps) {
  const [month, setMonth] = useControllableState({ value, defaultValue, onChange });
  const index = toIndex(month);
  if (month && index === null) warn('MonthPicker', `value ${JSON.stringify(month)} is not a YYYY-MM string, so nothing shows.`);
  const text = index === null ? '' : new Intl.DateTimeFormat(locale, format).format(new Date(Math.floor(index / 12), index % 12, 1));
  return (
    <PickerShell
      component="month-picker"
      label={label}
      helpText={helpText}
      error={error}
      required={required}
      empty={!month}
      text={text}
      placeholder={placeholder}
      size={size}
      native={native}
      panelLabel="Choose month"
      clear={clearable && month && !native.disabled ? () => setMonth('') : undefined}
      calendar={(close) => (
        <Months
          chosen={index}
          min={toIndex(min ?? '') ?? -Infinity}
          max={toIndex(max ?? '') ?? Infinity}
          locale={locale}
          onPick={(i) => {
            setMonth(fromIndex(i));
            close();
          }}
        />
      )}
    >
      <HiddenValue name={native.name} form={form} value={month} disabled={native.disabled} />
    </PickerShell>
  );
}

const ACROSS = 3;

/** One year's months. Arrows move, PageUp and PageDown change the year. */
function Months({ chosen, min, max, locale, onPick }: { chosen: number | null; min: number; max: number; locale?: string; onPick: (index: number) => void }) {
  const [focus, setFocus] = useState(() => {
    const now = new Date();
    return Math.max(min, Math.min(max, chosen ?? now.getFullYear() * 12 + now.getMonth()));
  });
  const grid = useRef<HTMLDivElement>(null);
  const moveFocus = useRef(true);
  useEffect(() => {
    if (moveFocus.current) grid.current?.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
  }, [focus]);

  const year = Math.floor(focus / 12);
  const short = new Intl.DateTimeFormat(locale, { month: 'short' });
  const long = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' });
  const clamp = (i: number) => Math.max(min, Math.min(max, i));
  const turn = (by: number) => {
    moveFocus.current = false;
    setFocus(clamp(focus + by * 12));
  };
  const onKeyDown = (e: KeyboardEvent) => {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -ACROSS, ArrowDown: ACROSS, PageUp: -12, PageDown: 12, Home: -(focus % 12), End: 11 - (focus % 12) }[e.key];
    if (step === undefined) return;
    e.preventDefault();
    moveFocus.current = true;
    setFocus(clamp(focus + step));
  };
  return (
    <div className={calendar.calendar}>
      <div className={calendar.header}>
        <button type="button" className={calendar.nav} aria-label="Previous year" disabled={year * 12 - 1 < min} onClick={() => turn(-1)}>
          <ChevronLeftIcon />
        </button>
        <span className={calendar.month} aria-live="polite">{year}</span>
        <button type="button" className={calendar.nav} aria-label="Next year" disabled={(year + 1) * 12 > max} onClick={() => turn(1)}>
          <ChevronRightIcon />
        </button>
      </div>
      <div ref={grid} role="group" aria-label={String(year)} className={styles.months} onKeyDown={onKeyDown}>
        {Array.from({ length: 12 }, (_, m) => {
          const i = year * 12 + m;
          const date = new Date(year, m, 1);
          return (
            <button
              key={m}
              type="button"
              className={cx(calendar.day, styles.month, i === chosen && calendar.selected)}
              aria-label={long.format(date)}
              aria-pressed={i === chosen}
              disabled={i < min || i > max}
              tabIndex={i === focus ? 0 : -1}
              onClick={() => onPick(i)}
            >
              {short.format(date)}
            </button>
          );
        })}
      </div>
    </div>
  );
}
