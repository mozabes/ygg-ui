import { useState } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import type { StyleWithVars } from '../../internal/overlay';
import { FieldShell, useFieldIds, type FieldProps } from '../../internal/field';
import { useControllableState } from '../../hooks/useControllableState';
import styles from './RangeSlider.module.css';

export type RangeSliderProps = Omit<PropsOf<'div'>, 'onChange' | 'defaultValue'> &
  Omit<FieldProps, 'required'> & {
    value?: [number, number];
    defaultValue?: [number, number];
    onChange?: (value: [number, number]) => void;
    min?: number;
    max?: number;
    step?: number;
    /** Smallest allowed gap between the two handles. */
    minGap?: number;
    disabled?: boolean;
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
    <FieldShell {...ids} label={label} error={error} disabled={disabled} className={className} style={style}>
      <div {...rest} className={styles.slider} style={{ '--ygg-lo': `${pct(lo)}%`, '--ygg-hi': `${pct(hi)}%` } as StyleWithVars}>
        <div className={styles.track} />
        <input
          type="range"
          id={ids.controlId}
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
          onChange={(e) => setRange([Math.min(Number(e.target.value), hi - minGap), hi])}
        />
        <input
          type="range"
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
          onChange={(e) => setRange([lo, Math.max(Number(e.target.value), lo + minGap)])}
        />
      </div>
      <div className={styles.values}>
        <span>{format(lo)}</span>
        <span>{format(hi)}</span>
      </div>
    </FieldShell>
  );
}
