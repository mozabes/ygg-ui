import { useRef, useState, type Ref } from 'react';
import { HiddenValue } from '../../internal/HiddenValue';
import type { PropsOf } from '../../internal/props';
import { mergeRefs } from '../../internal/refs';
import { warn } from '../../internal/warn';
import { useChanged } from '../../internal/useChanged';
import { useControllableState } from '../../hooks/useControllableState';
import { Calendar, type DateRange } from '../calendar/Calendar';
import { formatDate, fromISO, parseDate, type ISODate } from '../calendar/dates';
import { PickerShell, type ButtonProps, type PickerBase } from './PickerShell';

export type DatePickerProps = ButtonProps &
  PickerBase & {
    /** `YYYY-MM-DD` (controlled); `''` for none. */
    value?: ISODate;
    /** Date at first, when uncontrolled. */
    defaultValue?: ISODate;
    /** Fires with `YYYY-MM-DD`, or `''` when cleared. */
    onChange?: (value: ISODate) => void;
    /** Add a button that empties it. */
    clearable?: boolean;
    /**
     * An input to type the date in, with the calendar behind a button. Takes `3/10/2026` in the
     * locale's order, `10 Mar 2026` and `2026-03-10`. Good for dates people know, like a birthday.
     */
    editable?: boolean;
    /** Form field name; submits the ISO value. */
    name?: string;
  };

/**
 * A button showing the date, opening a Calendar with month and year menus. Values are `YYYY-MM-DD`
 * strings. `ref` and native props go to the button (with `editable`, the input).
 *
 * Parts (`data-slot`): `date-picker`, `date-picker-label`, `date-picker-control`, `date-picker-trigger`
 * (the button), `date-picker-input` (with `editable`), `date-picker-clear`, `date-picker-panel`,
 * `date-picker-help`, `date-picker-error`.
 */
export function DatePicker({
  value,
  defaultValue = '',
  onChange,
  label,
  helpText,
  error,
  required,
  placeholder,
  min,
  max,
  isDateDisabled,
  weekStartsOn,
  locale,
  size = 'medium',
  format = { dateStyle: 'medium' },
  clearable = false,
  editable = false,
  form,
  ...native
}: DatePickerProps) {
  const [date, setDate] = useControllableState({ value, defaultValue, onChange });
  if (date && !fromISO(date)) warn('DatePicker', `value ${JSON.stringify(date)} is not a YYYY-MM-DD string, so no date shows. Convert a Date with toISO(date).`);
  const text = formatDate(date, locale, format);
  const allowed = (d: ISODate) => (!min || d >= min) && (!max || d <= max) && !isDateDisabled?.(d);
  const [wrong, setWrong] = useState('');
  const dateChanged = useChanged(date);
  if (dateChanged) setWrong('');

  return (
    <PickerShell
      component="date-picker"
      label={label}
      helpText={helpText}
      error={error || wrong}
      required={required}
      empty={!date}
      text={text}
      placeholder={placeholder ?? (editable ? formatDate('2026-01-31', locale, { dateStyle: 'short' }) : 'Select a date')}
      size={size}
      native={native}
      panelLabel="Choose date"
      clear={clearable && date && !native.disabled ? () => {
        setWrong('');
        setDate('');
      } : undefined}
      field={
        editable
          ? (props) => (
              <TypedDate
                {...props}
                text={text}
                onCommit={(typed) => {
                  const next = typed.trim() ? parseDate(typed, locale) : '';
                  if (next === null) setWrong(`“${typed.trim()}” is not a date`);
                  else if (next && !allowed(next)) setWrong(`${formatDate(next, locale, format)} can’t be chosen`);
                  else {
                    setWrong('');
                    setDate(next);
                    return true;
                  }
                  return false;
                }}
              />
            )
          : undefined
      }
      calendar={(close) => (
        <Calendar
          value={date}
          min={min}
          max={max}
          isDateDisabled={isDateDisabled}
          weekStartsOn={weekStartsOn}
          locale={locale}
          monthYearSelect
          autoFocus
          onChange={(d) => {
            setWrong('');
            setDate(d);
            close();
          }}
        />
      )}
    >
      <HiddenValue name={native.name} form={form} value={date} disabled={native.disabled} />
    </PickerShell>
  );
}

/** Text that becomes a date on blur or Enter. Text that isn't one stays, to be corrected. */
function TypedDate({ text, onCommit, ref, onBlur, onKeyDown, ...rest }: { text: string; onCommit: (typed: string) => boolean } & Omit<PropsOf<'input'>, 'value' | 'onChange'>) {
  const [draft, setDraft] = useState<string | null>(null);
  const own = useRef<HTMLInputElement>(null);
  const textChanged = useChanged(text);
  if (textChanged) setDraft(null);
  const commit = () => {
    if (draft !== null && onCommit(draft)) setDraft(null);
  };
  return (
    <input
      autoComplete="off"
      {...rest}
      ref={mergeRefs(ref as Ref<HTMLInputElement>, own)}
      type="text"
      value={draft ?? text}
      onChange={(e) => setDraft(e.currentTarget.value)}
      onBlur={(e) => {
        commit();
        onBlur?.(e);
      }}
      onKeyDown={(e) => {
        onKeyDown?.(e);
        // Not prevented: Enter still submits a form, with the new date in it.
        if (e.key === 'Enter' && !e.defaultPrevented) commit();
      }}
    />
  );
}

export type DateRangePickerProps = ButtonProps &
  PickerBase & {
    /** `{ start, end }` as `YYYY-MM-DD` strings (controlled); `null` for none. */
    value?: DateRange | null;
    /** Range at first, when uncontrolled. */
    defaultValue?: DateRange | null;
    /** Fires once both ends are picked. */
    onChange?: (value: DateRange) => void;
    /** Adds a button that empties it, and fires when it is pressed. Set a controlled `value` to null here. */
    onClear?: () => void;
    /** Form field name; submits `<name>-start` and `<name>-end`. */
    name?: string;
  };

/**
 * Two clicks pick a start and an end, in either order. `ref` and native props go to the button.
 *
 * Parts (`data-slot`): `date-range-picker`, `date-range-picker-label`, `date-range-picker-control`,
 * `date-range-picker-trigger` (the button), `date-range-picker-clear`, `date-range-picker-panel`,
 * `date-range-picker-help`, `date-range-picker-error`.
 */
export function DateRangePicker({
  value,
  defaultValue = null,
  onChange,
  onClear,
  label,
  helpText,
  error,
  required,
  placeholder = 'Select dates',
  min,
  max,
  isDateDisabled,
  weekStartsOn,
  locale,
  size = 'medium',
  format = { dateStyle: 'medium' },
  form,
  ...native
}: DateRangePickerProps) {
  const [range, setRange] = useControllableState<DateRange | null>({
    value,
    defaultValue,
    onChange: (next) => (next ? onChange?.(next) : onClear?.()),
  });
  const { name, disabled } = native;
  return (
    <PickerShell
      component="date-range-picker"
      label={label}
      helpText={helpText}
      error={error}
      required={required}
      empty={!range}
      text={range ? `${formatDate(range.start, locale, format)} – ${formatDate(range.end, locale, format)}` : ''}
      placeholder={placeholder}
      size={size}
      native={native}
      panelLabel="Choose dates"
      clear={onClear && range && !disabled ? () => setRange(null) : undefined}
      calendar={(close) => (
        <Calendar
          mode="range"
          value={range}
          min={min}
          max={max}
          isDateDisabled={isDateDisabled}
          weekStartsOn={weekStartsOn}
          locale={locale}
          monthYearSelect
          autoFocus
          onChange={(r) => {
            setRange(r);
            close();
          }}
        />
      )}
    >
      {name && range && (
        <>
          <HiddenValue name={`${name}-start`} form={form} value={range.start} disabled={disabled} />
          <HiddenValue name={`${name}-end`} form={form} value={range.end} disabled={disabled} />
        </>
      )}
    </PickerShell>
  );
}
