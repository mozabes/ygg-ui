import type { ReactNode } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { VisuallyHidden } from '../visually-hidden/VisuallyHidden';
import styles from './Indicator.module.css';

export type IndicatorProps = PropsOf<
  'span',
  {
    /** The number shown. Nothing shows at 0. Leave it out for a plain dot. */
    count?: number;
    /** Past this it reads "99+". */
    max?: number;
    /** What it means, read out after the thing it sits on: `unread`, `new`. */
    label: string;
    /** Whether it shows at all. */
    show?: boolean;
    /** Colour, by meaning. */
    variant?: 'primary' | 'success' | 'warning' | 'danger' | 'neutral';
    /** The corner it sits on. */
    placement?: 'top-start' | 'top-end' | 'bottom-start' | 'bottom-end';
    /** What it sits on, such as an icon button or an `Avatar`. */
    children: ReactNode;
  }
>;

/**
 * A count or a dot on the corner of something: unread messages on a bell. For a count in a line of
 * text use `Badge`; `TabBar`, `NavRail` and `Avatar` have their own.
 *
 * Parts (`data-slot`): `indicator`, `indicator-mark`.
 */
export function Indicator({ count, max = 99, label, show = true, variant = 'danger', placement = 'top-end', children, className, ...rest }: IndicatorProps) {
  const visible = show && count !== 0;
  return (
    <span data-slot="indicator" {...rest} className={cx(styles.indicator, className)}>
      {children}
      {visible && (
        <>
          <span data-slot="indicator-mark" aria-hidden="true" data-placement={placement} className={cx(styles.mark, count === undefined && styles.dot, styles[variant])}>
            {count !== undefined && (count > max ? `${max}+` : count)}
          </span>
          <VisuallyHidden>{count === undefined ? label : `${count} ${label}`}</VisuallyHidden>
        </>
      )}
    </span>
  );
}
