import { ModalSurface, type ModalSurfaceProps } from '../../internal/ModalSurface';

export type DrawerPlacement = 'start' | 'end' | 'top' | 'bottom';
export type DrawerProps = Omit<ModalSurfaceProps, 'placement' | 'size'> & { placement?: DrawerPlacement };

/** A modal panel that slides in from an edge. */
export function Drawer({ placement = 'end', ...props }: DrawerProps) {
  return <ModalSurface {...props} placement={placement} />;
}
