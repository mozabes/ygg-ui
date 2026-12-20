import { useEffect, useId, useRef, type ReactNode } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { mergeRefs } from '../../internal/refs';
import { usePopover, useWrappedTriggerAria, type Placement } from '../../internal/overlay';
import overlay from '../../internal/overlay.module.css';
import styles from './Tooltip.module.css';

export type TooltipProps = PropsOf<
  'div',
  {
    /** What the bubble says. It is also read out as the control's description. */
    content: ReactNode;
    /** Side and alignment; it flips when there is no room. */
    placement?: Placement;
    /** Never show. */
    disabled?: boolean;
    /** Gap between trigger and tooltip, px. */
    distance?: number;
    /** Hover delay before showing, ms. */
    delay?: number;
  }
>;

/**
 * Shows on hover, keyboard focus and, on a phone, while a finger rests on it. It describes the first focusable control in `children`. A
 * button with only an icon still needs its own `aria-label`. `ref` and props go to the bubble.
 */
export function Tooltip({
  content,
  placement = 'top',
  disabled = false,
  distance = 8,
  delay = 300,
  children,
  className,
  style,
  ref,
  id: idProp,
  ...rest
}: TooltipProps) {
  const pop = usePopover({ mode: 'manual', placement, distance });
  const generated = useId();
  const id = idProp ?? generated;
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const { setOpen } = pop;

  // On the control, and from the start: set when the bubble opens, it would miss the announcement.
  useWrappedTriggerAria(pop.triggerRef, { 'aria-describedby': disabled || !content ? undefined : id });

  const show = (wait: number) => {
    if (disabled) return;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(true), wait);
  };
  const hide = () => {
    clearTimeout(timer.current);
    setOpen(false);
  };
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (!pop.open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [pop.open, setOpen]);

  return (
    <span className={styles.host}>
      <span
        ref={pop.triggerProps.ref}
        style={pop.triggerProps.style}
        className={cx(overlay.anchor, styles.trigger)}
        onPointerEnter={() => show(delay)}
        onPointerLeave={hide}
        // A tap focuses the control too, and the bubble would stay up over the page.
        onFocus={(e) => (e.target as Element).matches(':focus-visible') && show(0)}
        onPointerCancel={hide}
        onBlur={hide}
      >
        {children}
      </span>
      <div
        role="tooltip"
        data-slot="tooltip"
        {...rest}
        id={id}
        {...pop.panelProps}
        ref={mergeRefs(ref, pop.panelProps.ref)}
        className={cx(overlay.popover, styles.tooltip, className)}
        style={{ ...pop.panelProps.style, ...style }}
      >
        {content}
      </div>
    </span>
  );
}
