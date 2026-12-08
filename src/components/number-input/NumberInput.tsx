import { useEffect, useState } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { MinusIcon } from '../../internal/icons';
import { FieldShell, fieldStyles as f, useFieldIds, type ControlSize, type FieldProps } from '../../internal/field';
import { useControllableState } from '../../hooks/useControllableState';
import styles from './NumberInput.module.css';

export type NumberInputSize = ControlSize;

export type NumberInputProps = Omit<PropsOf<'input'>, 'value' | 'defaultValue' | 'onChange' | 'size' | 'min' | 'max' | 'step'> &
  FieldProps & {
    /** A number, or `null` for blank. Blank is only for `nullable` fields. */
    value?: number | null;
    defaultValue?: number | null;
    /** Fires when a number is committed (blur, Enter, step), not on each keystroke. */
    onChange?: (value: number) => void;
    /** Let the field be left or made blank. It then starts blank instead of at 0. */
    nullable?: boolean;
    /** Fires when a `nullable` field is emptied; set your value to `null`. */
    onClear?: () => void;
    min?: number;
    max?: number;
    step?: number;
    size?: NumberInputSize;
    /** Intl options for the display while not editing, e.g. { style: 'currency', currency: 'USD' }. */
    format?: Intl.NumberFormatOptions;
    locale?: string;
  };

const PlusIcon = () => (
  <svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true">
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);

/** Number field with step buttons. Up/Down step, Shift steps ×10; clamps to min/max on commit. */
export function NumberInput({
  nullable = false,
  value,
  defaultValue,
  onChange,
  onClear,
  min,
  max,
  step = 1,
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
  ...rest
}: NumberInputProps) {
  const [num, setNum] = useControllableState<number | null>({
    value,
    defaultValue: defaultValue !== undefined ? defaultValue : nullable ? null : 0,
    onChange: (next) => (next === null ? onClear?.() : onChange?.(next)),
  });
  const [draft, setDraft] = useState<string | null>(null);
  const ids = useFieldIds({ id, helpText, error });
  const clamp = (n: number) => Math.min(max ?? Infinity, Math.max(min ?? -Infinity, n));
  const round = (n: number) => Number(n.toFixed(Math.max(0, (String(step).split('.')[1] ?? '').length)));
  // Stepping from blank counts from zero.
  const bump = (dir: number, big = false) => setNum(clamp(round((num ?? 0) + dir * step * (big ? 10 : 1))));
  useEffect(() => setDraft(null), [num]);

  const shown = draft ?? (num === null ? '' : format ? new Intl.NumberFormat(locale, format).format(num) : String(num));

  return (
    <FieldShell {...ids} label={label} required={required} error={error} disabled={disabled} className={className} style={style}>
      <div className={cx(f.control, f[size], styles.wrapper)}>
        <button type="button" className={styles.step} disabled={disabled || (min !== undefined && num !== null && num <= min)} onClick={() => bump(-1)} aria-label="Decrease" tabIndex={-1}>
          <MinusIcon />
        </button>
        <input
          {...rest}
          {...ids.controlAria}
          role="spinbutton"
          inputMode="decimal"
          aria-valuenow={num ?? undefined}
          aria-valuemin={min}
          aria-valuemax={max}
          className={cx(f.native, styles.input)}
          value={shown}
          disabled={disabled}
          required={required}
          onFocus={(e) => {
            setDraft(num === null ? '' : String(num));
            rest.onFocus?.(e);
          }}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={(e) => {
            const parsed = Number(draft);
            if (draft !== null && draft.trim() !== '' && Number.isFinite(parsed)) setNum(clamp(parsed));
            else if (nullable && draft?.trim() === '') setNum(null);
            setDraft(null);
            rest.onBlur?.(e);
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
              e.preventDefault();
              bump(e.key === 'ArrowUp' ? 1 : -1, e.shiftKey);
            } else if (e.key === 'Enter') {
              e.currentTarget.blur();
            }
            rest.onKeyDown?.(e);
          }}
        />
        <button type="button" className={styles.step} disabled={disabled || (max !== undefined && num !== null && num >= max)} onClick={() => bump(1)} aria-label="Increase" tabIndex={-1}>
          <PlusIcon />
        </button>
      </div>
    </FieldShell>
  );
}
