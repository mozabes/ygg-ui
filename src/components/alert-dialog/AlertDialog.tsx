import type { ReactNode } from 'react';
import { ModalSurface } from '../../internal/ModalSurface';
import { Button } from '../button/Button';

export interface AlertDialogProps {
  /** Whether it is showing. You own this: set it to `false` in `onConfirm` and `onCancel`. */
  open: boolean;
  /** The question, shown as the title. */
  label: string;
  /** What will happen, under the question. */
  description?: ReactNode;
  /** Text of the button that goes ahead. Name the action: "Delete", not "OK". */
  confirmLabel?: string;
  /** Text of the button that backs out. */
  cancelLabel?: string;
  /** `danger` for something that cannot be undone. */
  variant?: 'danger' | 'primary';
  /** Busy after confirming: a spinner on that button, and cancel is off. */
  loading?: boolean;
  /** Fires when the confirm button is pressed. */
  onConfirm: () => void;
  /** Fires on cancel or Escape. A click outside does nothing. */
  onCancel: () => void;
  className?: string;
}

/**
 * Confirm/cancel flow for destructive or hard-to-undo actions. Backdrop clicks don't dismiss it.
 *
 * Parts (`data-slot`): `alert-dialog-overlay` (the `<dialog>`), `alert-dialog` (the panel),
 * `alert-dialog-header`, `alert-dialog-title`, `alert-dialog-description`, `alert-dialog-close`,
 * `alert-dialog-body`, `alert-dialog-footer`.
 */
export function AlertDialog({
  open,
  label,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'primary',
  loading = false,
  onConfirm,
  onCancel,
  className,
}: AlertDialogProps) {
  return (
    <ModalSurface
      slotName="alert-dialog"
      placement="center"
      role="alertdialog"
      open={open}
      label={label}
      description={description}
      size="small"
      onClose={onCancel}
      closeOnBackdrop={false}
      className={className}
      footer={
        <>
          <Button variant="neutral" onClick={onCancel} disabled={loading}>
            {cancelLabel}
          </Button>
          <Button variant={variant} onClick={onConfirm} loading={loading}>
            {confirmLabel}
          </Button>
        </>
      }
    />
  );
}
