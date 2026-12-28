import { ModalSurface, type ModalSurfaceProps } from '../../internal/ModalSurface';

export type DialogSize = 'small' | 'medium' | 'large' | 'full';
export type DialogProps = Omit<ModalSurfaceProps, 'placement'>;

/**
 * A centred modal. Escape and backdrop clicks call `onClose`; focus moves in and back. Children stay
 * mounted while closed (reset form state by changing a `key`), and `footer` sits outside the body, so a
 * submit button there needs `form={formId}`. Selecting text and releasing outside the panel does not close it.
 *
 * Parts (`data-slot`): `dialog-overlay` (the `<dialog>`), `dialog` (the panel), `dialog-header`,
 * `dialog-title`, `dialog-description`, `dialog-close`, `dialog-body` (only with children), `dialog-footer`.
 */
export function Dialog(props: DialogProps) {
  return <ModalSurface {...props} placement="center" slotName="dialog" />;
}
