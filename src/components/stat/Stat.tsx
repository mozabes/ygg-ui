import type { ReactNode } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import styles from './Stat.module.css';

export type StatProps = PropsOf<
  'div',
  {
    label: ReactNode;
    value: ReactNode;
    /** Change vs a previous period, e.g. "+12%". Coloured by `trend`. */
    delta?: ReactNode;
    trend?: 'up' | 'down' | 'neutral';
    /** Whether "up" is good (default) or bad, e.g. for error rates. */
    upIsGood?: boolean;
    helpText?: ReactNode;
    icon?: ReactNode;
  }
>;

/** A single headline number with label and change. */
export function Stat({ label, value, delta, trend = 'neutral', upIsGood = true, helpText, icon, className, ...rest }: StatProps) {
  const good = trend === 'neutral' ? null : (trend === 'up') === upIsGood;
  return (
    <div {...rest} className={cx(styles.stat, className)}>
      <div className={styles.top}>
        <span className={styles.label}>{label}</span>
        {icon && <span className={styles.icon} aria-hidden="true">{icon}</span>}
      </div>
      <div className={styles.value}>{value}</div>
      {(delta || helpText) && (
        <div className={styles.bottom}>
          {delta && (
            <span className={cx(styles.delta, good === true && styles.good, good === false && styles.bad)}>
              {trend === 'up' ? '▲' : trend === 'down' ? '▼' : ''} {delta}
            </span>
          )}
          {helpText && <span className={styles.help}>{helpText}</span>}
        </div>
      )}
    </div>
  );
}
