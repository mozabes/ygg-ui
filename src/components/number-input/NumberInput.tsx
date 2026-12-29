import { useEffect, useRef, useState } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { HiddenValue } from '../../internal/HiddenValue';
import { MinusIcon } from '../../internal/icons';
import { slot } from '../../internal/slot';
import { FieldShell, fieldStyles as f, useFieldIds, type ControlSize, type FieldProps } from '../../internal/field';
import { useControllableState } from '../../hooks/useControllableState';
import { parseNumber } from './parseNumber';
import { useScrub } from './useScrub';
import touch from '../../internal/touch.module.css';
import styles from './NumberInput.module.css';

export type NumberInputSize = ControlSize;

export type NumberInputProps = Omit<PropsOf<'input'>, 'value' | 'defaultValue' | 'onChange' | 'size' | 'min' | 'max' | 'step'> &
  FieldProps & {
    /** A number, or `null` for blank. Blank is only for `nullable` fields. */
    value?: number | null;
    /** Starting number, uncontrolled. */
    defaultValue?: number | null;
    /** Fires when a number is committed (blur, Enter, step), not on each keystroke. */
    onChange?: (value: number) => void;
    /** Let the field be left or made blank. It then starts blank instead of at 0. */
    nullable?: boolean;
    /** Fires when a `nullable` field is emptied; set your value to `null`. */
    onClear?: () => void;
    /** Smallest value; lower ones are raised to it when committed. Below zero, phones show the full keyboard, which has a minus sign. */
    min?: number;
    /** Largest value; higher ones are lowered to it when committed. */
    max?: number;
    /** What one press of a button or arrow key adds. Also sets how many decimals stepping keeps. */
    step?: number;
    /**
     * Drag sideways on the number to change it, one step every few pixels (Shift for ten). A click still
     * types. `onChange` fires at every step of the drag, so an undo history should count them as one change.
     */
    scrub?: boolean;
    /** What a drag adds every few pixels, if not `step`: more for a wide range, so crossing it doesn't take many drags. */
    scrubStep?: number;
    /** Height and text size. */
    size?: NumberInputSize;
    /** Form field name. Submits the plain number (`1200`), not the formatted text. */
    name?: string;
    /** Intl options for the display while not editing, e.g. { style: 'currency', currency: 'USD' }. */
    format?: Intl.NumberFormatOptions;
    /** Language tag for showing and reading numbers, e.g. `de-DE`. Default: the browser's. */
    locale?: string;
  };

const PlusIcon = () => (
  <svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true">
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);

/**
 * Number field with step buttons. Up/Down step from what is typed, Shift steps ×10; clamps to min/max
 * on commit (blur, Enter or a step). Takes numbers as people type them (`1,200`, `1,5`, `$12`); anything
 * else goes back to the last number. With `scrub`, a sideways drag changes it too.
 *
 * Parts (`data-slot`): `number-input`, `number-input-label`, `number-input-control` (the box),
 * `number-input-input`, `number-input-decrease`, `number-input-increase`, `number-input-help`, `number-input-error`.
 */
export function NumberInput({
  nullable = false,
  value,
  defaultValue,
  onChange,
  onClear,
  min,
  max,
  step = 1,
  scrub = false,
  scrubStep = step,
  label,
  helpText,
  error,
  required,
  size = 'medium',
  format,
  locale,
  disabled,
  className,
  style,
  id,
  name,
  form,
  'aria-describedby': describedBy,
  'aria-invalid': invalid,
  ...rest
}: NumberInputProps) {
  const [num, setNum] = useControllableState<number | null>({
    value,
    defaultValue: defaultValue !== undefined ? defaultValue : nullable ? null : 0,
    onChange: (next) => (next === null ? onClear?.() : onChange?.(next)),
  });
  const [draft, setDraft] = useState<string | null>(null);
  const ids = useFieldIds({ id, name, helpText, error, 'aria-describedby': describedBy, 'aria-invalid': invalid });
  const clamp = (n: number) => Math.min(max ?? Infinity, Math.max(min ?? -Infinity, n));
  const round = (n: number) => Number(n.toFixed(Math.max(0, (String(step).split('.')[1] ?? '').length)));
  const typed = draft === null ? undefined : parseNumber(draft, { locale, percent: format?.style === 'percent' });
  // Changes made here, so the effect below can tell them from a new `value` passed in.
  const own = useRef<number | null | undefined>(undefined);
  const commit = (next: number | null) => {
    own.current = next;
    setNum(next);
  };
  // Steps from what is typed, else the value; from blank it counts from zero.
  const bump = (dir: number, big = false) => {
    const next = clamp(round((typed ?? num ?? 0) + dir * step * (big ? 10 : 1)));
    commit(next);
    if (draft !== null) setDraft(String(next));
  };
  const commitTyped = () => {
    if (typed !== undefined) commit(clamp(typed));
    else if (nullable && draft?.trim() === '') commit(null);
  };
  const canScrub = scrub && !disabled && !rest.readOnly;
  const scrubbing = useScrub(rest, num ?? 0, (from, steps) => {
    const next = clamp(round(from + steps * scrubStep));
    if (next !== from) commit(next);
    return next;
  });
  useEffect(() => {
    if (own.current !== num) setDraft(null);
    own.current = undefined;
  }, [num]);

  const shown = draft ?? (num === null ? '' : format ? new Intl.NumberFormat(locale, format).format(num) : String(num));

  return (
    <FieldShell {...ids} slotName="number-input" label={label} required={required} disabled={disabled} className={className} style={style}>
      <div data-slot={slot('number-input', 'control')} className={cx(f.control, f[size], styles.wrapper)}>
        <button type="button" data-slot={slot('number-input', 'decrease')} className={cx(styles.step, touch.target)} disabled={disabled || (min !== undefined && num !== null && num <= min)} onClick={() => bump(-1)} aria-label="Decrease" tabIndex={-1}>
          <MinusIcon />
        </button>
        <input
          {...rest}
          {...ids.controlAria}
          {...(canScrub && scrubbing)}
          data-slot={slot('number-input', 'input')}
          role="spinbutton"
          // A phone's number pad has no minus sign.
          inputMode={min !== undefined && min < 0 ? 'text' : 'decimal'}
          aria-valuenow={num ?? undefined}
          aria-valuemin={min}
          aria-valuemax={max}
          className={cx(f.native, styles.input, canScrub && styles.scrub)}
          value={shown}
          disabled={disabled}
          required={required}
          onFocus={(e) => {
            setDraft(num === null ? '' : String(num));
            rest.onFocus?.(e);
          }}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={(e) => {
            commitTyped();
            setDraft(null);
            rest.onBlur?.(e);
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
              e.preventDefault();
              bump(e.key === 'ArrowUp' ? 1 : -1, e.shiftKey);
            } else if (e.key === 'Enter') {
              // Commit and stay put, so Enter also submits the form, with the new value in it.
              commitTyped();
            }
            rest.onKeyDown?.(e);
          }}
        />
        <button type="button" data-slot={slot('number-input', 'increase')} className={cx(styles.step, touch.target)} disabled={disabled || (max !== undefined && num !== null && num >= max)} onClick={() => bump(1)} aria-label="Increase" tabIndex={-1}>
          <PlusIcon />
        </button>
      </div>
      <HiddenValue name={name} form={form} value={num === null ? '' : String(num)} disabled={disabled} />
    </FieldShell>
  );
}
