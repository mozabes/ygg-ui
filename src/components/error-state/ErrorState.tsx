import type { ReactNode } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import styles from './ErrorState.module.css';

export type ErrorStateProps = PropsOf<
  'div',
  {
    /** Replaces the default exclamation mark. */
    icon?: ReactNode;
    /** What went wrong, in a few words. */
    title: ReactNode;
    /** What to do about it. */
    description?: ReactNode;
  }
>;

/** EmptyState's danger-toned sibling, for load/request failures. `children` are the actions. */
export function ErrorState({ icon, title, description, children, className, ...rest }: ErrorStateProps) {
  return (
    <div role="alert" data-slot="error-state" {...rest} className={cx(styles.host, className)}>
      <div className={styles.icon} aria-hidden="true">
        {icon ?? (
          <svg viewBox="0 0 24 24" className={styles.defaultIcon} aria-hidden="true">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
        )}
      </div>
      <p className={styles.title}>{title}</p>
      {description && <p className={styles.description}>{description}</p>}
      {children && <div className={styles.actions}>{children}</div>}
    </div>
  );
}
