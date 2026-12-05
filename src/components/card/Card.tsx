import type { ReactNode } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import styles from './Card.module.css';

export type CardProps = PropsOf<
  'div',
  {
    header?: ReactNode;
    footer?: ReactNode;
    /** Full-bleed media above the header. */
    image?: ReactNode;
    /** Lift on hover; use for clickable cards. */
    interactive?: boolean;
  }
>;

export function Card({ header, footer, image, interactive = false, children, className, ...rest }: CardProps) {
  return (
    <div {...rest} className={cx(styles.card, interactive && styles.interactive, className)}>
      {image && <div className={styles.image}>{image}</div>}
      {header && <div className={styles.header}>{header}</div>}
      <div className={styles.body}>{children}</div>
      {footer && <div className={styles.footer}>{footer}</div>}
    </div>
  );
}
