import type { ReactNode } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import styles from './Callout.module.css';

export type CalloutVariant = 'primary' | 'success' | 'warning' | 'danger' | 'neutral';
export type CalloutProps = PropsOf<'div', {
  /** Colour, by meaning. */
  variant?: CalloutVariant;
  /** Bold first line. */
  title?: ReactNode;
  /** Before the text. Decorative. */
  icon?: ReactNode;
}>;

/** Inline highlighted block for long-form content (a docs-style admonition). */
export function Callout({ variant = 'neutral', title, icon, children, className, ...rest }: CalloutProps) {
  return (
    <div data-slot="callout" {...rest} className={cx(styles.callout, styles[variant], className)}>
      {icon && (
        <span className={styles.icon} aria-hidden="true">
          {icon}
        </span>
      )}
      <div className={styles.content}>
        {title && <div className={styles.title}>{title}</div>}
        <div className={styles.body}>{children}</div>
      </div>
    </div>
  );
}
