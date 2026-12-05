import type { ReactNode } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { CloseIcon } from '../../internal/icons';
import styles from './Banner.module.css';

export type BannerVariant = 'primary' | 'success' | 'warning' | 'danger' | 'neutral';
export type BannerProps = PropsOf<'div', { variant?: BannerVariant; actions?: ReactNode; onDismiss?: () => void }>;

/** Full-width message bar, typically pinned to the top of a page or section. */
export function Banner({ variant = 'primary', actions, onDismiss, children, className, ...rest }: BannerProps) {
  return (
    <div role="status" {...rest} className={cx(styles.banner, styles[variant], className)}>
      <span className={styles.content}>{children}</span>
      {actions && <span className={styles.actions}>{actions}</span>}
      {onDismiss && (
        <button type="button" className={styles.dismiss} onClick={onDismiss} aria-label="Dismiss">
          <CloseIcon />
        </button>
      )}
    </div>
  );
}
