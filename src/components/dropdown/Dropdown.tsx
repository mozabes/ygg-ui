import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { mergeRefs } from '../../internal/refs';
import { usePopover, useWrappedTriggerAria, type Placement } from '../../internal/overlay';
import overlay from '../../internal/overlay.module.css';
import { MenuContext, focusMenuItem } from '../menu/Menu';
import styles from './Dropdown.module.css';

export type DropdownProps = PropsOf<
  'div',
  {
    /** The element that opens the dropdown, usually a Button. */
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

/**
 * A trigger plus a floating panel, usually holding a `<Menu>`. Opening moves focus to the
 * first menu item (ArrowDown on the trigger opens it too); choosing an item closes it and
 * returns focus to the trigger. `ref` and props go to the panel.
 */
export function Dropdown({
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
}: DropdownProps) {
  const pop = usePopover({ open, defaultOpen, onOpenChange, placement, distance });
  const { 'aria-expanded': _expanded, ...wrapperProps } = pop.triggerProps;
  useWrappedTriggerAria(pop.triggerRef, {
    'aria-expanded': disabled ? undefined : String(pop.open),
    'aria-haspopup': 'menu',
    'aria-disabled': disabled ? 'true' : undefined,
  }, { panel: pop.panelRef, role: 'menu' });
  const { setOpen, triggerRef, panelRef } = pop;
  const wasOpen = useRef(pop.open);

  useEffect(() => {
    if (pop.open && !wasOpen.current) requestAnimationFrame(() => focusMenuItem(panelRef.current));
    wasOpen.current = pop.open;
  }, [pop.open, panelRef]);

  const ctx = useMemo(
    () => ({
      close: () => {
        setOpen(false);
        triggerRef.current?.querySelector<HTMLElement>('button, a, [tabindex]')?.focus();
      },
    }),
    [setOpen, triggerRef],
  );

  return (
    <span role="none" className={styles.host}>
      <span
        {...wrapperProps}
        role="none"
        data-slot="dropdown-trigger"
        className={cx(overlay.anchor, styles.trigger, disabled && styles.disabled)}
        onPointerDown={disabled ? undefined : pop.triggerProps.onPointerDown}
        onClick={disabled ? undefined : pop.triggerProps.onClick}
        onKeyDown={disabled ? undefined : pop.triggerProps.onKeyDown}
      >
        {trigger}
      </span>
      <div
        data-slot="dropdown"
        {...rest}
        {...pop.panelProps}
        ref={mergeRefs(ref, pop.panelProps.ref)}
        className={cx(overlay.popover, overlay.panel, overlay.scroll, styles.panel, className)}
        style={{ ...pop.panelProps.style, ...style }}
      >
        <MenuContext.Provider value={ctx}>{children}</MenuContext.Provider>
      </div>
    </span>
  );
}
