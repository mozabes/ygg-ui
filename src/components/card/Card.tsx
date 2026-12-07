import type { ReactNode } from 'react';
import { cx } from '../../internal/cx';
import { hueClass, type Hue } from '../../internal/hue';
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
    /**
     * `solid` fills the card with `hue` under dark text; `accent` adds a thick top edge in `hue`;
     * `dashed` is a placeholder or drop area; `ghost` has no chrome until `selected`.
     */
    variant?: 'default' | 'solid' | 'accent' | 'dashed' | 'ghost';
    hue?: Hue;
    /** Outline the card, to show it is the current one. */
    selected?: boolean;
  }
>;

/** Bordered panel for grouping content, with optional header, footer and image. */
export function Card({ header, footer, image, interactive = false, variant = 'default', hue, selected = false, children, className, onClick, onKeyDown, ...rest }: CardProps) {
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
      data-selected={selected || undefined}
      className={cx(styles.card, variant !== 'default' && styles[variant], hueClass(hue), interactive && styles.interactive, className)}>
      {image && <div className={styles.image}>{image}</div>}
      {header && <div className={styles.header}>{header}</div>}
      <div className={styles.body}>{children}</div>
      {footer && <div className={styles.footer}>{footer}</div>}
    </div>
  );
}
