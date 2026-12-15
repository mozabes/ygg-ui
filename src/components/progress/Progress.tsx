import type { ReactNode } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import type { StyleWithVars } from '../../internal/overlay';
import styles from './Progress.module.css';

export type ProgressVariant = 'primary' | 'success' | 'warning' | 'danger' | 'neutral';
export type ProgressSize = 'small' | 'medium' | 'large';

export type ProgressProps = PropsOf<
  'div',
  {
    /** How far along, from 0 to `max`. */
    value?: number;
    max?: number;
    /** Colour, by meaning. */
    variant?: ProgressVariant;
    size?: ProgressSize;
    /** Shown, and read out as its name. With a ring it is only read out. */
    label?: string;
    /** Busy with no known end: an animation instead of a value. */
    indeterminate?: boolean;
    /** Show the percentage next to the label. Default: on unless indeterminate. */
    showValue?: boolean;
    /** A bar, or a ring. */
    shape?: 'bar' | 'circle';
    /** Replaces the percentage, e.g. `"34 min"`. Setting it shows the value. */
    valueLabel?: ReactNode;
    /** `inline` puts label, bar and value on one row (`label | bar | value`), for lists of meters. Bar only. */
    layout?: 'stacked' | 'inline';
    /** Inline layout: fixed label and value column widths, so a stack of meters lines up (e.g. `4.5rem`). */
    labelWidth?: string;
    /** Inline layout: fixed width of the value column. */
    valueWidth?: string;
  }
>;

/**
 * How far along something is: a bar or a ring.
 *
 * Parts, for styling: `progress-track`, `progress-bar`.
 */
export function Progress({
  value = 0,
  max = 100,
  variant = 'primary',
  size = 'medium',
  label,
  indeterminate = false,
  valueLabel,
  showValue = !indeterminate || valueLabel !== undefined,
  shape = 'bar',
  layout = 'stacked',
  labelWidth,
  valueWidth,
  className,
  style,
  ...rest
}: ProgressProps) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  const a11y = {
    role: 'progressbar',
    'aria-valuenow': indeterminate ? undefined : value,
    'aria-valuemin': 0,
    'aria-valuemax': max,
    'aria-valuetext': typeof valueLabel === 'string' ? valueLabel : undefined,
    'aria-label': label,
  } as const;
  const valueText = valueLabel ?? `${Math.round(pct)}%`;

  if (shape === 'circle') {
    return (
      <div
        {...a11y}
        data-slot="progress"
        {...rest}
        className={cx(styles.ring, styles[size], styles[variant], indeterminate && styles.spinning, className)}
        style={{ '--ygg-progress': indeterminate ? 25 : pct, ...style } as StyleWithVars}
      >
        <svg viewBox="0 0 36 36" className={styles.ringSvg} aria-hidden="true">
          <circle className={styles.ringTrack} cx="18" cy="18" r="15.9155" pathLength="100" />
          <circle className={styles.ringBar} cx="18" cy="18" r="15.9155" pathLength="100" />
        </svg>
        {showValue && <span className={styles.ringValue}>{valueText}</span>}
      </div>
    );
  }

  if (layout === 'inline') {
    const cols = [label && (labelWidth ?? 'auto'), 'minmax(0, 1fr)', showValue && (valueWidth ?? 'auto')].filter(Boolean).join(' ');
    return (
      <div data-slot="progress" {...rest} className={cx(styles.inline, className)} style={{ gridTemplateColumns: cols, ...style }}>
        {label && <span className={styles.inlineLabel}>{label}</span>}
        <div {...a11y} data-slot="progress-track" className={cx(styles.track, styles[size])}>
          <div
            data-slot="progress-bar"
            className={cx(indeterminate ? styles.indeterminate : styles.bar, styles[variant])}
            style={indeterminate ? undefined : { width: `${pct}%` }}
          />
        </div>
        {showValue && <span className={cx(styles.value, styles.inlineValue)}>{valueText}</span>}
      </div>
    );
  }

  return (
    <div data-slot="progress" {...rest} className={cx(styles.progress, className)} style={style}>
      {(label || showValue) && (
        <div className={styles.label}>
          {label && <span>{label}</span>}
          {showValue && <span className={styles.value}>{valueText}</span>}
        </div>
      )}
      <div {...a11y} data-slot="progress-track" className={cx(styles.track, styles[size])}>
        <div
          data-slot="progress-bar"
          className={cx(indeterminate ? styles.indeterminate : styles.bar, styles[variant])}
          style={indeterminate ? undefined : { width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
