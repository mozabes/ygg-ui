import { Children, useId, type ReactNode } from 'react';
import { cx } from './cx';
import type { PropsOf } from './props';
import { CloseIcon } from './icons';
import { useModal } from './overlay';
import { slot } from './slot';
import { useHostedToasts } from './toastHost';
import { warn } from './warn';
import overlay from './overlay.module.css';
import styles from './ModalSurface.module.css';

export type ModalPlacement = 'center' | 'start' | 'end' | 'top' | 'bottom';
export type ModalSize = 'small' | 'medium' | 'large' | 'full';

export type ModalSurfaceProps = PropsOf<
  'div',
  {
    /** Whether it is showing. You own this: set it to `false` in `onClose`. */
    open?: boolean;
    /** Asked to close: Escape, the backdrop or the close button. Set `open` to false. Not called when you close it yourself. */
    onClose?: () => void;
    /** Title, and the accessible name. */
    label?: ReactNode;
    /** Shown under the title; also the accessible description. */
    description?: ReactNode;
    /** Hide the title bar (keep `label` for the accessible name). */
    noHeader?: boolean;
    /** Pinned below the scrolling body, usually actions. */
    footer?: ReactNode;
    placement?: ModalPlacement;
    /** Maximum width; `full` fills the window. */
    size?: ModalSize;
    /** Let a click outside the panel close it. */
    closeOnBackdrop?: boolean;
    /** Let Escape close it. */
    closeOnEscape?: boolean;
    /** Drop the body padding, for content that runs edge to edge. */
    flush?: boolean;
  }
>;

/**
 * The one modal implementation behind Dialog, Drawer and CommandPalette: a native `<dialog>`
 * opened with showModal(), holding the visible panel. Props go to the panel.
 */
export function ModalSurface({
  open = false,
  onClose,
  label,
  description,
  noHeader = false,
  footer,
  placement = 'center',
  size = 'medium',
  closeOnBackdrop = true,
  closeOnEscape = true,
  flush = false,
  children,
  className,
  slotName,
  role,
  ...rest
}: ModalSurfaceProps & { slotName?: string }) {
  const { dialogProps } = useModal({ open, onClose, closeOnBackdrop, closeOnEscape });
  const titleId = useId();
  const descId = useId();
  const toasts = useHostedToasts(open);
  const plainLabel = typeof label === 'string' ? label : undefined;
  if (open && (noHeader ? !plainLabel : label === undefined || label === '')) {
    warn('Dialog', noHeader ? 'with `noHeader`, `label` must be a string, or screen readers have no name for the dialog.' : '`label` is missing, so the dialog has no title and no accessible name. Pass `label="…"`.');
  }

  return (
    <dialog
      {...dialogProps}
      data-slot={slot(slotName, 'overlay')}
      className={cx(overlay.modal, styles.modal, styles[placement])}
      // A role such as alertdialog goes on the <dialog>, which carries the name, not on the panel.
      role={role}
      aria-label={noHeader ? plainLabel : undefined}
      aria-labelledby={noHeader ? undefined : titleId}
      aria-describedby={description ? descId : undefined}
    >
      <div {...rest} data-slot={slot(slotName)} className={cx(styles.panel, styles[size], className)}>
        {!noHeader && (
          <header data-slot={slot(slotName, 'header')} className={styles.header}>
            <div className={styles.titles}>
              <h2 data-slot={slot(slotName, 'title')} id={titleId} className={styles.title}>
                {label}
              </h2>
              {description && (
                <p data-slot={slot(slotName, 'description')} id={descId} className={styles.description}>
                  {description}
                </p>
              )}
            </div>
            <button type="button" data-slot={slot(slotName, 'close')} className={styles.close} onClick={onClose} aria-label="Close">
              <CloseIcon />
            </button>
          </header>
        )}
        {noHeader && description && (
          <p id={descId} className={styles.srOnly}>
            {description}
          </p>
        )}
        {Children.toArray(children).length > 0 && (
          <div data-slot={slot(slotName, 'body')} className={cx(styles.body, flush && styles.flush)}>{children}</div>
        )}
        {footer && <footer data-slot={slot(slotName, 'footer')} className={styles.footer}>{footer}</footer>}
      </div>
      {toasts}
    </dialog>
  );
}
