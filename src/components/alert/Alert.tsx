import type { ReactNode } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { CloseIcon } from '../../internal/icons';
import styles from './Alert.module.css';

export type AlertVariant = 'primary' | 'success' | 'warning' | 'danger' | 'neutral';

export type AlertProps = PropsOf<
  'div',
  {
    variant?: AlertVariant;
    /** Bold first line. */
    title?: ReactNode;
    icon?: ReactNode;
    open?: boolean;
    closable?: boolean;
    onClose?: () => void;
    /** Trailing actions, e.g. buttons. */
    actions?: ReactNode;
  }
>;

export function Alert({
  variant = 'primary',
  title,
  icon,
  open = true,
  closable = false,
  onClose,
  actions,
  children,
  className,
  ...rest
}: AlertProps) {
  if (!open) return null;
  return (
    <div role="alert" {...rest} className={cx(styles.alert, styles[variant], className)}>
      {icon && <span className={styles.icon} aria-hidden="true">{icon}</span>}
      <div className={styles.content}>
        {title && <div className={styles.title}>{title}</div>}
        {children}
      </div>
      {actions && <div className={styles.actions}>{actions}</div>}
      {closable && (
        <button type="button" className={styles.close} onClick={onClose} aria-label="Close">
          <CloseIcon />
        </button>
      )}
    </div>
  );
}
