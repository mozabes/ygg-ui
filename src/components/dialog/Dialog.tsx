import { ModalSurface, type ModalSurfaceProps } from '../../internal/ModalSurface';

export type DialogSize = 'small' | 'medium' | 'large' | 'full';
export type DialogProps = Omit<ModalSurfaceProps, 'placement'>;

/** A centred modal. Escape and backdrop clicks call `onClose`; focus moves in and back. */
export function Dialog(props: DialogProps) {
  return <ModalSurface {...props} placement="center" />;
}
