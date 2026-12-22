import { HiddenValue } from '../../internal/HiddenValue';
import { slot } from '../../internal/slot';
import { warn } from '../../internal/warn';
import { useControllableState } from '../../hooks/useControllableState';
import { Button } from '../button/Button';
import { Calendar } from '../calendar/Calendar';
import { fromISO } from '../calendar/dates';
import { PickerShell, type ButtonProps, type PickerBase } from '../date-picker/PickerShell';
import { Input } from '../input/Input';
import styles from './DateTimePicker.module.css';

export type DateTimePickerProps = ButtonProps &
  Omit<PickerBase, 'min' | 'max'> & {
    /** `YYYY-MM-DDTHH:MM`, 24-hour, with no time zone (controlled); `''` for none. */
    value?: string;
    /** Date and time at first, when uncontrolled. */
    defaultValue?: string;
    /** Fires with `YYYY-MM-DDTHH:MM`, or `''` when cleared. */
    onChange?: (value: string) => void;
    /** Earliest, `YYYY-MM-DDTHH:MM`. */
    min?: string;
    /** Latest, `YYYY-MM-DDTHH:MM`. */
    max?: string;
    /** Time a day starts with when it is picked first, `HH:MM`. */
    defaultTime?: string;
    /** Add a button that empties it. */
    clearable?: boolean;
    /** Form field name; submits the value as written above. */
    name?: string;
  };

const PATTERN = /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})$/;

/**
 * A date and a time in one field: a button showing both, opening a calendar with a time under it.
 * Values are local `YYYY-MM-DDTHH:MM` strings, as in a native `datetime-local` input. `ref` and
 * native props go to the button.
 *
 * Parts (`data-slot`): `date-time-picker`, `date-time-picker-label`, `date-time-picker-control`,
 * `date-time-picker-trigger`, `date-time-picker-clear`, `date-time-picker-panel`,
 * `date-time-picker-time`, `date-time-picker-help`, `date-time-picker-error`.
 */
export function DateTimePicker({
  value,
  defaultValue = '',
  onChange,
  label,
  helpText,
  error,
  required,
  placeholder = 'Select a date and time',
  min,
  max,
  defaultTime = '12:00',
  isDateDisabled,
  weekStartsOn,
  locale,
  size = 'medium',
  format = { dateStyle: 'medium', timeStyle: 'short' },
  clearable = false,
  form,
  ...native
}: DateTimePickerProps) {
  const [current, setCurrent] = useControllableState({ value, defaultValue, onChange });
  const parts = PATTERN.exec(current);
  if (current && !parts) warn('DateTimePicker', `value ${JSON.stringify(current)} is not a YYYY-MM-DDTHH:MM string, so nothing shows.`);
  const day = parts?.[1] ?? '';
  const time = parts ? `${parts[2]}:${parts[3]}` : '';
  const write = (at: string) => {
    const m = PATTERN.exec(at);
    const d = fromISO(m?.[1]);
    if (!m || !d) return '';
    d.setHours(Number(m[2]), Number(m[3]));
    return new Intl.DateTimeFormat(locale, format).format(d);
  };
  // The strings sort in time order.
  const early = !!parts && !!min && current < min;
  const late = !!parts && !!max && current > max;
  const outside = early ? `Choose ${write(min!)} or later` : late ? `Choose ${write(max!)} or earlier` : undefined;

  const pickDay = (date: string) => {
    let next = `${date}T${time || defaultTime}`;
    // The day is allowed, so only its time can be too early or too late.
    if (min && next < min) next = min;
    if (max && next > max) next = max;
    setCurrent(next);
  };

  return (
    <PickerShell
      component="date-time-picker"
      label={label}
      helpText={helpText}
      error={error || outside}
      required={required}
      empty={!current}
      text={write(current)}
      placeholder={placeholder}
      size={size}
      native={native}
      panelLabel="Choose date and time"
      clear={clearable && current && !native.disabled ? () => setCurrent('') : undefined}
      calendar={(close) => (
        <>
          <Calendar
            value={day}
            min={min?.slice(0, 10)}
            max={max?.slice(0, 10)}
            isDateDisabled={isDateDisabled}
            weekStartsOn={weekStartsOn}
            locale={locale}
            monthYearSelect
            autoFocus
            onChange={pickDay}
          />
          <div data-slot={slot('date-time-picker', 'time')} className={styles.foot}>
            <Input
              className={styles.time}
              type="time"
              aria-label="Time"
              value={time}
              disabled={!day}
              // Half-typed, it is empty. The time stays until there is a whole new one.
              onChange={(e) => e.currentTarget.value && setCurrent(`${day}T${e.currentTarget.value.slice(0, 5)}`)}
            />
            <Button variant="primary" onClick={close}>Done</Button>
          </div>
        </>
      )}
    >
      <HiddenValue name={native.name} form={form} value={current} disabled={native.disabled} />
    </PickerShell>
  );
}
