import { ModalSurface, type ModalSurfaceProps } from '../../internal/ModalSurface';

export type DialogSize = 'small' | 'medium' | 'large' | 'full';
export type DialogProps = Omit<ModalSurfaceProps, 'placement'>;

/**
 * A centred modal. Escape and backdrop clicks call `onClose`; focus moves in and back. Children stay
 * mounted while closed (reset form state by changing a `key`), and `footer` sits outside the body, so a
 * submit button there needs `form={formId}`.
 */
export function Dialog(props: DialogProps) {
  return <ModalSurface {...props} placement="center" />;
}
