import { useState } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import type { StyleWithVars } from '../../internal/overlay';
import { FieldShell, useFieldIds, type FieldProps } from '../../internal/field';
import { HiddenValue } from '../../internal/HiddenValue';
import { useControllableState } from '../../hooks/useControllableState';
import styles from './RangeSlider.module.css';

export type RangeSliderProps = Omit<PropsOf<'div'>, 'onChange' | 'defaultValue'> &
  Omit<FieldProps, 'required'> & {
    /** `[low, high]` (controlled). Use with `onChange`. */
    value?: [number, number];
    /** Starting `[low, high]`, uncontrolled. Default: the whole range. */
    defaultValue?: [number, number];
    /** Fires with both ends while either handle moves. */
    onChange?: (value: [number, number]) => void;
    min?: number;
    max?: number;
    step?: number;
    /** Submit both ends with a form: two values under this name, low first. */
    name?: string;
    /** Smallest allowed gap between the two handles. */
    minGap?: number;
    disabled?: boolean;
    /** How a number is shown and read out, e.g. a currency. */
    format?: (n: number) => string;
  };

/** Two handles on one track for picking a range. Each handle is a native range input. */
export function RangeSlider({
  value,
  defaultValue,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  minGap = 0,
  disabled,
  format = String,
  name,
  label,
  helpText,
  error,
  className,
  style,
  id,
  ...rest
}: RangeSliderProps) {
  const [[lo, hi], setRange] = useControllableState<[number, number]>({ value, defaultValue: defaultValue ?? [min, max], onChange });
  const [top, setTop] = useState<'lo' | 'hi'>('hi');
  const ids = useFieldIds({ id, helpText, error });
  const pct = (n: number) => ((n - min) / (max - min || 1)) * 100;

  return (
    <FieldShell {...ids} slotName="range-slider" label={label} disabled={disabled} className={className} style={style}>
      <div role="group" aria-labelledby={label ? `${ids.controlId}-label` : undefined} {...rest} className={styles.slider} style={{ '--ygg-lo': `${pct(lo)}%`, '--ygg-hi': `${pct(hi)}%` } as StyleWithVars}>
        <div className={styles.track} />
        <input
          type="range"
          {...ids.controlAria}
          aria-label="Minimum"
          aria-valuetext={format(lo)}
          className={cx(styles.thumb, top === 'lo' && styles.top)}
          min={min}
          max={max}
          step={step}
          value={lo}
          disabled={disabled}
          onPointerDown={() => setTop('lo')}
          onFocus={() => setTop('lo')}
          onChange={(e) => setRange([Math.max(min, Math.min(Number(e.target.value), hi - minGap)), hi])}
        />
        <input
          type="range"
          aria-describedby={ids.controlAria['aria-describedby']}
          aria-invalid={ids.controlAria['aria-invalid']}
          aria-label="Maximum"
          aria-valuetext={format(hi)}
          className={cx(styles.thumb, top === 'hi' && styles.top)}
          min={min}
          max={max}
          step={step}
          value={hi}
          disabled={disabled}
          onPointerDown={() => setTop('hi')}
          onFocus={() => setTop('hi')}
          onChange={(e) => setRange([lo, Math.min(max, Math.max(Number(e.target.value), lo + minGap))])}
        />
      </div>
      <HiddenValue name={name} value={[String(lo), String(hi)]} disabled={disabled} />
      <div className={styles.values}>
        <span>{format(lo)}</span>
        <span>{format(hi)}</span>
      </div>
    </FieldShell>
  );
}
