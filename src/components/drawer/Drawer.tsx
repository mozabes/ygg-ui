import { ModalSurface, type ModalSurfaceProps } from '../../internal/ModalSurface';

export type DrawerPlacement = 'start' | 'end' | 'top' | 'bottom';
export type DrawerProps = Omit<ModalSurfaceProps, 'placement' | 'size'> & {
  /** Edge it slides in from. */
  placement?: DrawerPlacement;
};

/**
 * A modal panel that slides in from an edge.
 *
 * Parts (`data-slot`): `drawer-overlay` (the `<dialog>`), `drawer` (the panel), `drawer-header`,
 * `drawer-title`, `drawer-description`, `drawer-close`, `drawer-body`, `drawer-footer`.
 */
export function Drawer({ placement = 'end', ...props }: DrawerProps) {
  return <ModalSurface {...props} placement={placement} slotName="drawer" />;
}
