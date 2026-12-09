import { useEffect, useId, type ReactNode } from 'react';
import { cx } from './cx';
import type { PropsOf } from './props';
import { CloseIcon } from './icons';
import { useModal } from './overlay';
import { slot } from './slot';
import overlay from './overlay.module.css';
import styles from './ModalSurface.module.css';

export type ModalPlacement = 'center' | 'start' | 'end' | 'top' | 'bottom';
export type ModalSize = 'small' | 'medium' | 'large' | 'full';

export type ModalSurfaceProps = PropsOf<
  'div',
  {
    open?: boolean;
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
    size?: ModalSize;
    closeOnBackdrop?: boolean;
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
  const plainLabel = typeof label === 'string' ? label : undefined;
  // Without a header the only name a screen reader gets is a string `label`.
  useEffect(() => {
    if (open && noHeader && !plainLabel) {
      console.warn('ygg-ui: a modal with noHeader needs a string `label`, or it has no accessible name.');
    }
  }, [open, noHeader, plainLabel]);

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
        <div data-slot={slot(slotName, 'body')} className={cx(styles.body, flush && styles.flush)}>{children}</div>
        {footer && <footer data-slot={slot(slotName, 'footer')} className={styles.footer}>{footer}</footer>}
      </div>
    </dialog>
  );
}
