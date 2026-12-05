import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { usePopover, type Placement } from '../../internal/overlay';
import overlay from '../../internal/overlay.module.css';
import { MenuContext, focusMenuItem } from '../menu/Menu';
import styles from './Dropdown.module.css';

export type DropdownProps = PropsOf<
  'div',
  {
    /** The element that opens the dropdown, usually a Button. */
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

/**
 * A trigger plus a floating panel, usually holding a `<Menu>`. Opening moves focus to the
 * first menu item (ArrowDown on the trigger opens it too); choosing an item closes it and
 * returns focus to the trigger. Props go to the panel.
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
  ...rest
}: DropdownProps) {
  const pop = usePopover({ open, defaultOpen, onOpenChange, placement, distance });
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
    <span className={styles.host}>
      <span
        {...pop.triggerProps}
        aria-haspopup="menu"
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
        <MenuContext.Provider value={ctx}>{children}</MenuContext.Provider>
      </div>
    </span>
  );
}
