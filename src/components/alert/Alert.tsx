import type { ReactNode } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { CloseIcon } from '../../internal/icons';
import touch from '../../internal/touch.module.css';
import styles from './Alert.module.css';

export type AlertVariant = 'primary' | 'success' | 'warning' | 'danger' | 'neutral';

export type AlertProps = PropsOf<
  'div',
  {
    /** Colour, by meaning. */
    variant?: AlertVariant;
    /** Bold first line. */
    title?: ReactNode;
    /** Before the text. Decorative. */
    icon?: ReactNode;
    /** Set to `false` to hide it. */
    open?: boolean;
    /** Show a close button. It only calls `onClose`: hide the alert with `open`. */
    closable?: boolean;
    /** Fires when the close button is pressed. */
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
    <div role="alert" data-slot="alert" {...rest} className={cx(styles.alert, styles[variant], className)}>
      {icon && <span className={styles.icon} aria-hidden="true">{icon}</span>}
      <div className={styles.content}>
        {title && <div className={styles.title}>{title}</div>}
        {children}
      </div>
      {actions && <div className={styles.actions}>{actions}</div>}
      {closable && (
        <button type="button" className={cx(styles.close, touch.target)} onClick={onClose} aria-label="Close">
          <CloseIcon />
        </button>
      )}
    </div>
  );
}
