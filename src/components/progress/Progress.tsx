import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import type { StyleWithVars } from '../../internal/overlay';
import styles from './Progress.module.css';

export type ProgressVariant = 'primary' | 'success' | 'warning' | 'danger' | 'neutral';
export type ProgressSize = 'small' | 'medium' | 'large';

export type ProgressProps = PropsOf<
  'div',
  {
    value?: number;
    max?: number;
    variant?: ProgressVariant;
    size?: ProgressSize;
    label?: string;
    indeterminate?: boolean;
    /** Show the percentage next to the label. Default: on unless indeterminate. */
    showValue?: boolean;
    /** A bar, or a ring. */
    shape?: 'bar' | 'circle';
  }
>;

export function Progress({
  value = 0,
  max = 100,
  variant = 'primary',
  size = 'medium',
  label,
  indeterminate = false,
  showValue = !indeterminate,
  shape = 'bar',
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
    'aria-label': label,
  } as const;

  if (shape === 'circle') {
    return (
      <div
        {...a11y}
        {...rest}
        className={cx(styles.ring, styles[size], styles[variant], indeterminate && styles.spinning, className)}
        style={{ '--ygg-progress': indeterminate ? 25 : pct, ...style } as StyleWithVars}
      >
        <svg viewBox="0 0 36 36" className={styles.ringSvg} aria-hidden="true">
          <circle className={styles.ringTrack} cx="18" cy="18" r="15.9155" pathLength="100" />
          <circle className={styles.ringBar} cx="18" cy="18" r="15.9155" pathLength="100" />
        </svg>
        {showValue && <span className={styles.ringValue}>{Math.round(pct)}%</span>}
      </div>
    );
  }

  return (
    <div {...rest} className={cx(styles.progress, className)} style={style}>
      {(label || showValue) && (
        <div className={styles.label}>
          {label && <span>{label}</span>}
          {showValue && <span className={styles.value}>{Math.round(pct)}%</span>}
        </div>
      )}
      <div {...a11y} className={cx(styles.track, styles[size])}>
        <div
          className={cx(indeterminate ? styles.indeterminate : styles.bar, styles[variant])}
          style={indeterminate ? undefined : { width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
