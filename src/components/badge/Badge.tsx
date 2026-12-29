import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import styles from './Badge.module.css';

export type BadgeVariant = 'primary' | 'success' | 'warning' | 'danger' | 'neutral';

export type BadgeProps = PropsOf<
  'span',
  {
    /** Colour, by meaning. */
    variant?: BadgeVariant;
    /** Fully rounded ends. */
    pill?: boolean;
  }
>;

export function Badge({ variant = 'primary', pill = false, className, ...rest }: BadgeProps) {
  return <span data-slot="badge" {...rest} className={cx(styles.badge, styles[variant], pill && styles.pill, className)} />;
}
