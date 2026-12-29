import type { ReactNode } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { CloseIcon } from '../../internal/icons';
import touch from '../../internal/touch.module.css';
import styles from './Banner.module.css';

export type BannerVariant = 'primary' | 'success' | 'warning' | 'danger' | 'neutral';
export type BannerProps = PropsOf<'div', {
  /** Colour, by meaning. */
  variant?: BannerVariant;
  /** Buttons or links at the end. */
  actions?: ReactNode;
  /** Adds a dismiss button that calls this. Stop rendering the banner to hide it. */
  onDismiss?: () => void;
}>;

/** Full-width message bar, typically pinned to the top of a page or section. */
export function Banner({ variant = 'primary', actions, onDismiss, children, className, ...rest }: BannerProps) {
  return (
    <div role="status" data-slot="banner" {...rest} className={cx(styles.banner, styles[variant], className)}>
      <span className={styles.content}>{children}</span>
      {actions && <span className={styles.actions}>{actions}</span>}
      {onDismiss && (
        <button type="button" className={cx(styles.dismiss, touch.target)} onClick={onDismiss} aria-label="Dismiss">
          <CloseIcon />
        </button>
      )}
    </div>
  );
}
