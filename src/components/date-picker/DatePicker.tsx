import { useMemo, type ReactNode } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { CalendarIcon } from '../../internal/icons';
import { usePopover } from '../../internal/overlay';
import overlay from '../../internal/overlay.module.css';
import { FieldShell, fieldStyles as f, useFieldIds, type ControlSize, type FieldProps } from '../../internal/field';
import { useControllableState } from '../../hooks/useControllableState';
import { Calendar, type DateRange } from '../calendar/Calendar';
import { formatDate, type ISODate } from '../calendar/dates';
import styles from './DatePicker.module.css';

interface PickerBase extends FieldProps {
  placeholder?: string;
  disabled?: boolean;
  min?: ISODate;
  max?: ISODate;
  isDateDisabled?: (date: ISODate) => boolean;
  weekStartsOn?: number;
  locale?: string;
  size?: ControlSize;
  /** How the value is shown on the button. */
  format?: Intl.DateTimeFormatOptions;
  /** Form field name; submits the ISO value. */
  name?: string;
}

function usePickerShell({ id, helpText, error }: { id?: string; helpText?: ReactNode; error?: ReactNode }) {
  const ids = useFieldIds({ id, helpText, error });
  const pop = usePopover({ placement: 'bottom-start', distance: 4 });
  return { ids, pop };
}

export type DatePickerProps = Omit<PropsOf<'div'>, 'onChange' | 'defaultValue'> &
  PickerBase & {
    /** `YYYY-MM-DD`. */
    value?: ISODate;
    defaultValue?: ISODate;
    onChange?: (value: ISODate) => void;
  };

/** A button showing the date, opening a Calendar. Values are `YYYY-MM-DD` strings. */
export function DatePicker({
  value,
  defaultValue = '',
  onChange,
  label,
  helpText,
  error,
  required,
  placeholder = 'Select a date',
  disabled,
  min,
  max,
  isDateDisabled,
  weekStartsOn,
  locale,
  size = 'medium',
  format = { dateStyle: 'medium' },
  name,
  className,
  style,
  id,
  ...rest
}: DatePickerProps) {
  const [date, setDate] = useControllableState({ value, defaultValue, onChange });
  const { ids, pop } = usePickerShell({ id, helpText, error });
  const text = useMemo(() => formatDate(date, locale, format), [date, locale, format]);

  return (
    <FieldShell {...ids} label={label} required={required} error={error} disabled={disabled} className={className} style={style}>
      <button
        type="button"
        {...ids.controlAria}
        {...pop.triggerProps}
        aria-haspopup="dialog"
        disabled={disabled}
        className={cx(f.control, f[size], overlay.anchor, styles.trigger, !text && styles.placeholder)}
      >
        <CalendarIcon className={styles.icon} />
        {text || placeholder}
      </button>
      {name && <input type="hidden" name={name} value={date} />}
      <div {...rest} {...pop.panelProps} role="dialog" aria-label="Choose date" className={cx(overlay.popover, overlay.panel)}>
        {pop.open && (
          <Calendar
            value={date}
            min={min}
            max={max}
            isDateDisabled={isDateDisabled}
            weekStartsOn={weekStartsOn}
            locale={locale}
            autoFocus
            onChange={(d) => {
              setDate(d);
              pop.setOpen(false);
              pop.triggerRef.current?.focus();
            }}
          />
        )}
      </div>
    </FieldShell>
  );
}

export type DateRangePickerProps = Omit<PropsOf<'div'>, 'onChange' | 'defaultValue'> &
  PickerBase & {
    value?: DateRange | null;
    defaultValue?: DateRange | null;
    onChange?: (value: DateRange) => void;
  };

/** Two clicks pick a start and an end. */
export function DateRangePicker({
  value,
  defaultValue = null,
  onChange,
  label,
  helpText,
  error,
  required,
  placeholder = 'Select dates',
  disabled,
  min,
  max,
  isDateDisabled,
  weekStartsOn,
  locale,
  size = 'medium',
  format = { dateStyle: 'medium' },
  name,
  className,
  style,
  id,
  ...rest
}: DateRangePickerProps) {
  const [range, setRange] = useControllableState<DateRange | null>({
    value,
    defaultValue,
    onChange: onChange as ((v: DateRange | null) => void) | undefined,
  });
  const { ids, pop } = usePickerShell({ id, helpText, error });
  const text = range ? `${formatDate(range.start, locale, format)} – ${formatDate(range.end, locale, format)}` : '';

  return (
    <FieldShell {...ids} label={label} required={required} error={error} disabled={disabled} className={className} style={style}>
      <button
        type="button"
        {...ids.controlAria}
        {...pop.triggerProps}
        aria-haspopup="dialog"
        disabled={disabled}
        className={cx(f.control, f[size], overlay.anchor, styles.trigger, !text && styles.placeholder)}
      >
        <CalendarIcon className={styles.icon} />
        {text || placeholder}
      </button>
      {name && range && (
        <>
          <input type="hidden" name={`${name}-start`} value={range.start} />
          <input type="hidden" name={`${name}-end`} value={range.end} />
        </>
      )}
      <div {...rest} {...pop.panelProps} role="dialog" aria-label="Choose dates" className={cx(overlay.popover, overlay.panel)}>
        {pop.open && (
          <Calendar
            mode="range"
            value={range}
            min={min}
            max={max}
            isDateDisabled={isDateDisabled}
            weekStartsOn={weekStartsOn}
            locale={locale}
            autoFocus
            onChange={(r) => {
              setRange(r);
              pop.setOpen(false);
              pop.triggerRef.current?.focus();
            }}
          />
        )}
      </div>
    </FieldShell>
  );
}
