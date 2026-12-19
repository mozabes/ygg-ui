import { useState } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import type { StyleWithVars } from '../../internal/overlay';
import { slot } from '../../internal/slot';
import { FieldShell, useFieldIds, type FieldProps } from '../../internal/field';
import { useSliderTouch } from '../../internal/sliderDrag';
import styles from './Range.module.css';

export type RangeProps = PropsOf<
  'input',
  Omit<FieldProps, 'required'> & {
    /** The number (controlled). Use with the native `onChange`. */
    value?: number;
    /** The number at the start, uncontrolled. */
    defaultValue?: number;
    min?: number;
    max?: number;
    step?: number;
    /** Show the number at the far end of the label, always. The bubble is then off unless you set `tooltip`. */
    showValue?: boolean;
    /** Value bubble shown while focused or dragging. */
    tooltip?: 'top' | 'bottom' | 'none';
    /** How the number reads: in the bubble, beside the label, and to a screen reader. */
    format?: (value: number) => string;
  }
>;

/**
 * A native range `<input>` with a filled track.
 *
 * Parts (`data-slot`): `range`, `range-label`, `range-value`, `range-input`, `range-help`, `range-error`.
 */
export function Range({
  label,
  helpText,
  error,
  value,
  defaultValue = 50,
  min = 0,
  max = 100,
  step = 1,
  showValue = false,
  tooltip = showValue ? 'none' : 'top',
  format = String,
  disabled,
  className,
  style,
  id,
  onChange,
  'aria-describedby': describedBy,
  ...rest
}: RangeProps) {
  const ids = useFieldIds({ id, name: rest.name, helpText, error, 'aria-describedby': describedBy });
  const [internal, setInternal] = useState(defaultValue);
  const touch = useSliderTouch(1.125);
  const current = value ?? internal;
  const pct = ((current - min) / (max - min || 1)) * 100;

  const heading =
    showValue && label ? (
      <span className={styles.heading}>
        <span>{label}</span>
        {/* Hidden from the name: the slider already reads its value out. */}
        <span data-slot={slot('range', 'value')} className={styles.value} aria-hidden="true">{format(current)}</span>
      </span>
    ) : (
      label
    );

  return (
    <FieldShell {...ids} slotName="range" label={heading} disabled={disabled} className={className} style={style}>
      <div {...touch} className={styles.wrap} style={{ '--ygg-range-pct': `${pct}%` } as StyleWithVars}>
        {tooltip !== 'none' && <output className={cx(styles.bubble, styles[tooltip])}>{format(current)}</output>}
        <input
          {...rest}
          {...ids.controlAria}
          data-slot={slot('range', 'input')}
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
