import { useState } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import type { StyleWithVars } from '../../internal/overlay';
import { FieldShell, useFieldIds, type FieldProps } from '../../internal/field';
import styles from './Range.module.css';

export type RangeProps = PropsOf<
  'input',
  Omit<FieldProps, 'required'> & {
    value?: number;
    defaultValue?: number;
    min?: number;
    max?: number;
    step?: number;
    /** Value bubble shown while focused or dragging. */
    tooltip?: 'top' | 'bottom' | 'none';
    /** Formats the bubble and aria-valuetext. */
    format?: (value: number) => string;
  }
>;

/** A native range `<input>` with a filled track. */
export function Range({
  label,
  helpText,
  error,
  value,
  defaultValue = 50,
  min = 0,
  max = 100,
  step = 1,
  tooltip = 'top',
  format = String,
  disabled,
  className,
  style,
  id,
  onChange,
  'aria-describedby': describedBy,
  ...rest
}: RangeProps) {
  const ids = useFieldIds({ id, helpText, error, 'aria-describedby': describedBy });
  const [internal, setInternal] = useState(defaultValue);
  const current = value ?? internal;
  const pct = ((current - min) / (max - min || 1)) * 100;

  return (
    <FieldShell {...ids} label={label} error={error} disabled={disabled} className={className} style={style}>
      <div className={styles.wrap} style={{ '--ygg-range-pct': `${pct}%` } as StyleWithVars}>
        {tooltip !== 'none' && <output className={cx(styles.bubble, styles[tooltip])}>{format(current)}</output>}
        <input
          {...rest}
          {...ids.controlAria}
          type="range"
          className={styles.range}
          value={value}
          defaultValue={value === undefined ? defaultValue : undefined}
          min={min}
          max={max}
          step={step}
          disabled={disabled}
          aria-valuetext={format(current)}
          onChange={(e) => {
            setInternal(Number(e.currentTarget.value));
            onChange?.(e);
          }}
        />
      </div>
    </FieldShell>
  );
}
