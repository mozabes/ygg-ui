import { useRef, useState, type ReactNode, type Ref } from 'react';
import { compose } from '../../internal/compose';
import { cx } from '../../internal/cx';
import { HiddenValue } from '../../internal/HiddenValue';
import type { PropsOf } from '../../internal/props';
import { mergeRefs } from '../../internal/refs';
import { slot } from '../../internal/slot';
import { warn } from '../../internal/warn';
import { CalendarIcon, CloseIcon } from '../../internal/icons';
import { useChanged } from '../../internal/useChanged';
import { usePopover } from '../../internal/overlay';
import overlay from '../../internal/overlay.module.css';
import touch from '../../internal/touch.module.css';
import { FieldShell, fieldStyles as f, useFieldIds, type ControlSize, type FieldProps } from '../../internal/field';
import { useControllableState } from '../../hooks/useControllableState';
import { Calendar, type DateRange } from '../calendar/Calendar';
import { formatDate, fromISO, parseDate, type ISODate } from '../calendar/dates';
import styles from './DatePicker.module.css';

interface PickerBase extends FieldProps {
  /** Shown while no date is chosen. */
  placeholder?: string;
  /** Dim it and block opening. */
  disabled?: boolean;
  /** First day that can be chosen. */
  min?: ISODate;
  /** Last day that can be chosen. */
  max?: ISODate;
  /** Return true for days that can't be chosen. */
  isDateDisabled?: (date: ISODate) => boolean;
  /** 0 = Sunday … 6 = Saturday. */
  weekStartsOn?: number;
  /** BCP 47 locale for month and weekday names and the shown date. */
  locale?: string;
  /** Height and text size. */
  size?: ControlSize;
  /** How the value is shown on the button. */
  format?: Intl.DateTimeFormatOptions;
}

type ButtonProps = Omit<PropsOf<'button'>, 'value' | 'defaultValue' | 'onChange' | 'type' | 'children'>;

interface ShellProps extends FieldProps {
  component: string;
  empty: boolean;
  text: string;
  placeholder: string;
  clear?: () => void;
  panelLabel: string;
  size: ControlSize;
  /** The button's native props, plus className, style and id for the field. */
  native: ButtonProps;
  /** An input to type in, in place of the button. Gets what the button would. */
  field?: (props: object) => ReactNode;
  calendar: (close: () => void) => ReactNode;
  children?: ReactNode;
}

/** What both pickers share: the field, the button (or input), the clear button and the panel. */
function PickerShell({ component, empty, text, placeholder, clear, panelLabel, size, native, field, calendar, children, label, helpText, error, required }: ShellProps) {
  const { className, style, id, ref, name, disabled, onClick, onPointerDown, onKeyDown, 'aria-describedby': describedBy, 'aria-invalid': invalid, ...rest } = native;
  const ids = useFieldIds({ id, name, helpText, error, missing: !!required && empty, 'aria-describedby': describedBy, 'aria-invalid': invalid });
  const pop = usePopover({ placement: 'bottom-start', distance: 4 });
  const opener = {
    'aria-haspopup': 'dialog' as const,
    'aria-expanded': pop.open,
    disabled,
    onPointerDown: pop.triggerProps.onPointerDown,
    onClick: pop.triggerProps.onClick,
  };
  return (
    <FieldShell {...ids} slotName={component} label={label} required={required} disabled={disabled} className={className} style={style}>
      <div data-slot={slot(component, 'control')} className={cx(styles.box, overlay.anchor, field && f.control, field && f[size])} style={pop.triggerProps.style}>
        {field ? (
          <>
            {field({ ...rest, ...ids.controlAria, ref, disabled, onClick, onPointerDown, onKeyDown, placeholder, className: f.native, 'data-slot': slot(component, 'input') })}
            {clear && <ClearButton component={component} onClick={clear} />}
            <button type="button" ref={pop.triggerProps.ref} aria-label={panelLabel} data-slot={slot(component, 'trigger')} className={cx(f.iconButton, touch.target)} {...opener}>
              <CalendarIcon />
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              {...rest}
              {...ids.controlAria}
              {...opener}
              ref={mergeRefs(ref, pop.triggerProps.ref)}
              data-slot={slot(component, 'trigger')}
              onPointerDown={compose(onPointerDown, opener.onPointerDown)}
              onClick={compose(onClick, opener.onClick)}
              onKeyDown={compose(onKeyDown, pop.triggerProps.onKeyDown)}
              className={cx(f.control, f[size], styles.trigger, !text && styles.placeholder, clear && styles.clearable)}
            >
              <CalendarIcon className={styles.icon} />
              {text || placeholder}
            </button>
            {clear && <ClearButton component={component} onClick={clear} className={styles.clear} />}
          </>
        )}
      </div>
      {children}
      <div {...pop.panelProps} data-slot={slot(component, 'panel')} role="dialog" aria-label={panelLabel} className={cx(overlay.popover, overlay.panel, overlay.scroll)}>
        {pop.open &&
          calendar(() => {
            pop.setOpen(false);
            pop.triggerRef.current?.focus();
          })}
      </div>
    </FieldShell>
  );
}

function ClearButton({ component, onClick, className }: { component: string; onClick: () => void; className?: string }) {
  return (
    <button type="button" data-slot={slot(component, 'clear')} aria-label="Clear" className={cx(f.iconButton, touch.target, className)} onClick={onClick}>
      <CloseIcon />
    </button>
  );
}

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
