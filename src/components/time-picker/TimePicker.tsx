import { useEffect, useMemo, useRef } from 'react';
import { cx } from '../../internal/cx';
import { slot } from '../../internal/slot';
import type { PropsOf } from '../../internal/props';
import { mergeRefs } from '../../internal/refs';
import { ChevronDownIcon } from '../../internal/icons';
import { OptionList, optionStyles, useOptionList, type ListOption } from '../../internal/OptionList';
import { usePopover } from '../../internal/overlay';
import overlay from '../../internal/overlay.module.css';
import touch from '../../internal/touch.module.css';
import { FieldShell, fieldStyles as f, useFieldIds, type ControlSize, type FieldProps } from '../../internal/field';
import { useControllableState } from '../../hooks/useControllableState';
import styles from './TimePicker.module.css';

export type TimePickerProps = Omit<PropsOf<'input'>, 'value' | 'defaultValue' | 'onChange' | 'size' | 'type' | 'min' | 'max'> &
  FieldProps & {
    /** `HH:MM`, 24-hour (controlled); `''` for none. Shown in the reader's own format. */
    value?: string;
    /** Time at first, when uncontrolled. */
    defaultValue?: string;
    /** Fires with `HH:MM`, or `''` while the time is incomplete. */
    onChange?: (value: string) => void;
    /** Earliest time, `HH:MM`. */
    min?: string;
    /** Latest time, `HH:MM`. */
    max?: string;
    /** Minutes between the times in the list. Any minute can be typed. */
    interval?: number;
    /** BCP 47 locale for the list. The field itself follows the browser. */
    locale?: string;
    /** Height and text size. */
    size?: ControlSize;
  };

const toMinutes = (t: string | undefined, fallback: number) => {
  const m = /^(\d{1,2}):(\d{2})/.exec(t ?? '');
  return m ? Number(m[1]) * 60 + Number(m[2]) : fallback;
};
const two = (n: number) => String(n).padStart(2, '0');

/**
 * A native time input, for typing, plus a list of times to pick from. `ref` and native props go to
 * the input; the value is always 24-hour `HH:MM`.
 *
 * Parts (`data-slot`): `time-picker`, `time-picker-label`, `time-picker-control` (the box),
 * `time-picker-input`, `time-picker-toggle`, `time-picker-panel`, `time-picker-list`,
 * `time-picker-option`, `time-picker-status`, `time-picker-help`, `time-picker-error`.
 */
export function TimePicker({
  value,
  defaultValue = '',
  onChange,
  min,
  max,
  interval = 30,
  locale,
  label,
  helpText,
  error,
  required,
  size = 'medium',
  disabled,
  className,
  style,
  id,
  ref,
  'aria-describedby': describedBy,
  'aria-invalid': invalid,
  ...rest
}: TimePickerProps) {
  const [time, setTime] = useControllableState({ value, defaultValue, onChange });
  const ids = useFieldIds({ id, name: rest.name, helpText, error, 'aria-describedby': describedBy, 'aria-invalid': invalid });
  const pop = usePopover({ placement: 'bottom-start', distance: 4 });
  const input = useRef<HTMLInputElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const { open, setOpen } = pop;

  const options = useMemo<ListOption[]>(() => {
    const format = new Intl.DateTimeFormat(locale, { timeStyle: 'short' });
    const out: ListOption[] = [];
    const last = toMinutes(max, 24 * 60 - 1);
    for (let t = toMinutes(min, 0); t <= last; t += Math.max(1, interval)) {
      const [h, m] = [Math.floor(t / 60), t % 60];
      out.push({ value: `${two(h)}:${two(m)}`, label: format.format(new Date(2023, 0, 1, h, m)) });
    }
    return out;
  }, [min, max, interval, locale]);
  const list = useOptionList({ component: 'TimePicker', options, query: '', filter: false, pickFirst: true });
  const { setActive } = list;

  // Open on the chosen time, or the nearest one, with the keyboard in the list.
  useEffect(() => {
    if (!open) return;
    const now = new Date();
    const at = toMinutes(time, now.getHours() * 60 + now.getMinutes());
    const after = options.findIndex((o) => toMinutes(o.value, 0) >= at);
    setActive(after < 0 ? options.length - 1 : after);
    requestAnimationFrame(() => box.current?.focus());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const pick = (o: ListOption) => {
    setTime(o.value);
    setOpen(false);
    input.current?.focus();
  };

  return (
    <FieldShell {...ids} slotName="time-picker" label={label} required={required} disabled={disabled} className={className} style={style}>
      <div data-slot={slot('time-picker', 'control')} className={cx(f.control, f[size], overlay.anchor, optionStyles.control)} style={pop.triggerProps.style}>
        <input
          {...rest}
          {...ids.controlAria}
          ref={mergeRefs(ref, input)}
          type="time"
          data-slot={slot('time-picker', 'input')}
          className={cx(f.native, styles.input)}
          value={time}
          min={min}
          max={max}
          disabled={disabled}
          required={required}
          onChange={(e) => setTime(e.currentTarget.value)}
        />
        <button
          type="button"
          data-slot={slot('time-picker', 'toggle')}
          ref={pop.triggerProps.ref}
          className={cx(f.iconButton, touch.target)}
          aria-label="Choose a time"
          aria-haspopup="listbox"
          aria-expanded={open}
          disabled={disabled}
          onPointerDown={pop.triggerProps.onPointerDown}
          onClick={pop.triggerProps.onClick}
          onKeyDown={pop.triggerProps.onKeyDown}
        >
          <ChevronDownIcon className={cx(optionStyles.chevron, open && optionStyles.chevronOpen)} />
        </button>
      </div>
      <div {...pop.panelProps} data-slot={slot('time-picker', 'panel')} className={cx(overlay.popover, overlay.panel, optionStyles.panel)}>
        {open && (
          <OptionList
            component="time-picker"
            list={list}
            label="Times"
            isSelected={(o) => o.value === time}
            onPick={pick}
            emptyText="No times"
            keyboard={{
              ref: box,
              onKeyDown: (e) => {
                if (e.key === 'ArrowDown') list.move(1);
                else if (e.key === 'ArrowUp') list.move(-1);
                else if (e.key === 'Home') setActive(0);
                else if (e.key === 'End') setActive(options.length - 1);
                else if (e.key === 'Enter' || e.key === ' ') {
                  if (list.shown[list.active]) pick(list.shown[list.active]);
                } else return;
                e.preventDefault();
              },
            }}
          />
        )}
      </div>
    </FieldShell>
  );
}
