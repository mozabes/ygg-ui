// What ygg-ui's own components are built from, for building ones it doesn't have. Public API.
import { cx } from './internal/cx';
import { usePopover as usePopoverBase, type Placement } from './internal/overlay';
import overlay from './internal/overlay.module.css';

export { FieldShell, useFieldIds, type FieldProps } from './internal/field';
export { HiddenValue } from './internal/HiddenValue';
export { mergeRefs, useMergedRefs } from './internal/refs';
export { compose as composeHandlers } from './internal/compose';
export { useRovingFocus } from './internal/roving';
export type { PropsOf } from './internal/props';
export type { StyleWithVars } from './internal/overlay';

export interface UsePopoverOptions {
  /** Open state (controlled). Use with `onOpenChange`. */
  open?: boolean;
  /** Start open, uncontrolled. */
  defaultOpen?: boolean;
  /** Fires when it opens or closes, however that happens. */
  onOpenChange?: (open: boolean) => void;
  /** `auto` closes on Escape or an outside click; `manual` only when you say so. */
  mode?: 'auto' | 'manual';
  /** Side and alignment; it flips when there is no room. */
  placement?: Placement;
  /** Gap between trigger and panel, px. */
  distance?: number;
}

/**
 * A floating panel of your own: spread `triggerProps` on the control and `panelProps` on the panel.
 * It sits in the browser's top layer, follows its trigger, flips at the edges, closes on Escape or an
 * outside click and gives focus back. Give the panel a `role` and a name. Merge a `className`,
 * `style` or handler of your own with theirs rather than replacing it.
 */
export function usePopover(options: UsePopoverOptions = {}) {
  const { open, setOpen, triggerRef, panelRef, triggerProps, panelProps } = usePopoverBase(options);
  return {
    open,
    setOpen,
    triggerRef,
    panelRef,
    triggerProps: { ...triggerProps, className: overlay.anchor },
    panelProps: { ...panelProps, className: cx(overlay.popover, overlay.panel) },
  };
}
