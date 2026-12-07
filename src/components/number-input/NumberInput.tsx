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
    /** Always a number: there is no blank state. Use `Input inputMode="numeric"` for an optional one. */
    value?: number;
    defaultValue?: number;
    onChange?: (value: number) => void;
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
  value,
  defaultValue = 0,
  onChange,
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
  const [num, setNum] = useControllableState({ value, defaultValue, onChange });
  const [draft, setDraft] = useState<string | null>(null);
  const ids = useFieldIds({ id, helpText, error });
  const clamp = (n: number) => Math.min(max ?? Infinity, Math.max(min ?? -Infinity, n));
  const round = (n: number) => Number(n.toFixed(Math.max(0, (String(step).split('.')[1] ?? '').length)));
  const bump = (dir: number, big = false) => setNum(clamp(round(num + dir * step * (big ? 10 : 1))));
  useEffect(() => setDraft(null), [num]);

  const shown = draft ?? (format ? new Intl.NumberFormat(locale, format).format(num) : String(num));

  return (
    <FieldShell {...ids} label={label} required={required} error={error} disabled={disabled} className={className} style={style}>
      <div className={cx(f.control, f[size], styles.wrapper)}>
        <button type="button" className={styles.step} disabled={disabled || (min !== undefined && num <= min)} onClick={() => bump(-1)} aria-label="Decrease" tabIndex={-1}>
          <MinusIcon />
        </button>
        <input
          {...rest}
          {...ids.controlAria}
          role="spinbutton"
          inputMode="decimal"
          aria-valuenow={num}
          aria-valuemin={min}
          aria-valuemax={max}
          className={cx(f.native, styles.input)}
          value={shown}
          disabled={disabled}
          required={required}
          onFocus={(e) => {
            setDraft(String(num));
            rest.onFocus?.(e);
          }}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={(e) => {
            const parsed = Number(draft);
            if (draft !== null && draft.trim() !== '' && Number.isFinite(parsed)) setNum(clamp(parsed));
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
        <button type="button" className={styles.step} disabled={disabled || (max !== undefined && num >= max)} onClick={() => bump(1)} aria-label="Increase" tabIndex={-1}>
          <PlusIcon />
        </button>
      </div>
    </FieldShell>
  );
}
