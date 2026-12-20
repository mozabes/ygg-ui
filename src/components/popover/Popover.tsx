import type { ReactNode } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { mergeRefs } from '../../internal/refs';
import { usePopover, useWrappedTriggerAria, type Placement } from '../../internal/overlay';
import overlay from '../../internal/overlay.module.css';
import styles from './Popover.module.css';

export type PopoverProps = PropsOf<
  'div',
  {
    /** The element that opens it, usually a Button. */
    trigger: ReactNode;
    /** Open state (controlled). Use with `onOpenChange`. */
    open?: boolean;
    /** Start open, uncontrolled. */
    defaultOpen?: boolean;
    /** Fires when it opens or closes, however that happens. */
    onOpenChange?: (open: boolean) => void;
    /** Side and alignment; it flips when there is no room. */
    placement?: Placement;
    /** Ignore the trigger. */
    disabled?: boolean;
    /** Gap between trigger and panel, px. */
    distance?: number;
  }
>;

/** Click-to-open floating panel. Escape and outside clicks close it. `ref` and props go to the panel (`data-slot="popover"`). */
export function Popover({
  trigger,
  open,
  defaultOpen,
  onOpenChange,
  placement = 'bottom-start',
  disabled = false,
  distance = 4,
  children,
  className,
  style,
  ref,
  ...rest
}: PopoverProps) {
  const pop = usePopover({ open, defaultOpen, onOpenChange, placement, distance });
  const { 'aria-expanded': _expanded, ...wrapperProps } = pop.triggerProps;
  useWrappedTriggerAria(pop.triggerRef, {
    'aria-expanded': disabled ? undefined : String(pop.open),
    'aria-haspopup': 'dialog',
    'aria-disabled': disabled ? 'true' : undefined,
  });
  return (
    <span role="none" className={styles.host}>
      <span
        {...wrapperProps}
        role="none"
        data-slot="popover-trigger"
        className={cx(overlay.anchor, styles.trigger, disabled && styles.disabled)}
        onPointerDown={disabled ? undefined : pop.triggerProps.onPointerDown}
        onClick={disabled ? undefined : pop.triggerProps.onClick}
        onKeyDown={disabled ? undefined : pop.triggerProps.onKeyDown}
      >
        {trigger}
      </span>
      <div
        data-slot="popover"
        {...rest}
        {...pop.panelProps}
        ref={mergeRefs(ref, pop.panelProps.ref)}
        className={cx(overlay.popover, overlay.panel, overlay.scroll, styles.panel, className)}
        style={{ ...pop.panelProps.style, ...style }}
      >
        {children}
      </div>
    </span>
  );
}
