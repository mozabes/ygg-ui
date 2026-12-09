import type { ReactNode } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { usePopover, useWrappedTriggerAria, type Placement } from '../../internal/overlay';
import overlay from '../../internal/overlay.module.css';
import styles from './Popover.module.css';

export type PopoverProps = PropsOf<
  'div',
  {
    trigger: ReactNode;
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    placement?: Placement;
    disabled?: boolean;
    /** Gap between trigger and panel, px. */
    distance?: number;
  }
>;

/** Click-to-open floating panel. Escape and outside clicks close it. Props go to the panel. */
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
  ...rest
}: PopoverProps) {
  const pop = usePopover({ open, defaultOpen, onOpenChange, placement, distance });
  const { 'aria-expanded': _expanded, ...wrapperProps } = pop.triggerProps;
  useWrappedTriggerAria(pop.triggerRef, {
    'aria-expanded': disabled ? undefined : String(pop.open),
    'aria-haspopup': 'dialog',
  });
  return (
    <span role="none" className={styles.host}>
      <span
        {...wrapperProps}
        role="none"
        className={cx(overlay.anchor, styles.trigger, disabled && styles.disabled)}
        onPointerDown={disabled ? undefined : pop.triggerProps.onPointerDown}
        onClick={disabled ? undefined : pop.triggerProps.onClick}
        onKeyDown={disabled ? undefined : pop.triggerProps.onKeyDown}
      >
        {trigger}
      </span>
      <div
        {...rest}
        {...pop.panelProps}
        className={cx(overlay.popover, overlay.panel, styles.panel, className)}
        style={{ ...pop.panelProps.style, ...style }}
      >
        {children}
      </div>
    </span>
  );
}
