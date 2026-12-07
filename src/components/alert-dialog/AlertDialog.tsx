import type { ReactNode } from 'react';
import { ModalSurface } from '../../internal/ModalSurface';
import { Button } from '../button/Button';

export interface AlertDialogProps {
  open: boolean;
  label: string;
  description?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'primary';
  loading?: boolean;
  onConfirm: () => void;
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
