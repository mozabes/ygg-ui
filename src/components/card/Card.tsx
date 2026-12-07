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
    /** Lift on hover; use for clickable cards. With an `onClick` it also becomes a keyboard-reachable button. */
    interactive?: boolean;
  }
>;

/** Bordered panel for grouping content, with optional header, footer and image. */
export function Card({ header, footer, image, interactive = false, children, className, onClick, onKeyDown, ...rest }: CardProps) {
  const pressable = interactive && onClick !== undefined;
  return (
    <div
      {...rest}
      {...(pressable ? { role: 'button', tabIndex: 0 } : {})}
      onClick={onClick}
      onKeyDown={(e) => {
        onKeyDown?.(e);
        // Enter and Space activate it, like a button (ignored when a control inside has the focus).
        if (pressable && e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          e.currentTarget.click();
        }
      }}
      className={cx(styles.card, interactive && styles.interactive, className)}>
      {image && <div className={styles.image}>{image}</div>}
      {header && <div className={styles.header}>{header}</div>}
      <div className={styles.body}>{children}</div>
      {footer && <div className={styles.footer}>{footer}</div>}
    </div>
  );
}
