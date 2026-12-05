import { useEffect, useRef, type ReactNode } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { usePopover, type Placement } from '../../internal/overlay';
import overlay from '../../internal/overlay.module.css';
import styles from './HoverCard.module.css';

export type HoverCardProps = PropsOf<
  'div',
  {
    trigger: ReactNode;
    placement?: Placement;
    openDelay?: number;
    closeDelay?: number;
  }
>;

/** Hover/focus-triggered floating card for richer previews than a Tooltip. Props go to the card. */
export function HoverCard({ trigger, placement = 'bottom', openDelay = 300, closeDelay = 150, children, className, style, ...rest }: HoverCardProps) {
  const pop = usePopover({ mode: 'manual', placement, distance: 8 });
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const { setOpen } = pop;
  const schedule = (open: boolean) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(open), open ? openDelay : closeDelay);
  };
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <span className={styles.host}>
      <span
        ref={pop.triggerProps.ref}
        style={pop.triggerProps.style}
        className={cx(overlay.anchor, styles.trigger)}
        onPointerEnter={() => schedule(true)}
        onPointerLeave={() => schedule(false)}
        onFocus={() => schedule(true)}
        onBlur={() => schedule(false)}
      >
        {trigger}
      </span>
      <div
        {...rest}
        {...pop.panelProps}
        className={cx(overlay.popover, overlay.panel, styles.card, className)}
        style={{ ...pop.panelProps.style, ...style }}
        onPointerEnter={() => schedule(true)}
        onPointerLeave={() => schedule(false)}
      >
        {children}
      </div>
    </span>
  );
}
