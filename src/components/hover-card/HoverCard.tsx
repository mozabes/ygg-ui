import { useEffect, useRef, type ReactNode } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { mergeRefs } from '../../internal/refs';
import { usePopover, type Placement } from '../../internal/overlay';
import overlay from '../../internal/overlay.module.css';
import styles from './HoverCard.module.css';

export type HoverCardProps = PropsOf<
  'div',
  {
    /** The element to hover or focus, usually a Link. */
    trigger: ReactNode;
    /** Side and alignment; it flips when there is no room. */
    placement?: Placement;
    /** Wait before showing, ms. */
    openDelay?: number;
    /** Wait before hiding, ms, so the pointer can travel to the card. */
    closeDelay?: number;
  }
>;

/** Hover/focus-triggered floating card for richer previews than a Tooltip. `ref` and props go to the card. */
export function HoverCard({ trigger, placement = 'bottom', openDelay = 300, closeDelay = 150, children, className, style, ref, onPointerEnter, onPointerLeave, ...rest }: HoverCardProps) {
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
        data-slot="hover-card"
        {...rest}
        {...pop.panelProps}
        ref={mergeRefs(ref, pop.panelProps.ref)}
        className={cx(overlay.popover, overlay.panel, styles.card, className)}
        style={{ ...pop.panelProps.style, ...style }}
        onPointerEnter={(e) => {
          onPointerEnter?.(e);
          if (!e.defaultPrevented) schedule(true);
        }}
        onPointerLeave={(e) => {
          onPointerLeave?.(e);
          if (!e.defaultPrevented) schedule(false);
        }}
      >
        {children}
      </div>
    </span>
  );
}
