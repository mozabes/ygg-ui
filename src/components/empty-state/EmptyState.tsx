import type { ReactNode } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import styles from './EmptyState.module.css';

export type EmptyStateProps = PropsOf<
  'div',
  {
    /** Above the title. Decorative. */
    icon?: ReactNode;
    /** What is missing, e.g. "No games yet". */
    title: ReactNode;
    /** What to do about it. */
    description?: ReactNode;
  }
>;

/** `children` are the actions, rendered in a row under the text. */
export function EmptyState({ icon, title, description, children, className, ...rest }: EmptyStateProps) {
  return (
    <div data-slot="empty-state" {...rest} className={cx(styles.emptyState, className)}>
      {icon && (
        <div className={styles.icon} aria-hidden="true">
          {icon}
        </div>
      )}
      <p className={styles.title}>{title}</p>
      {description && <p className={styles.description}>{description}</p>}
      {children && <div className={styles.actions}>{children}</div>}
    </div>
  );
}
