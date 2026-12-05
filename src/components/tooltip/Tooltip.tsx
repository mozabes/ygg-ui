import { useEffect, useId, useRef, type ReactNode } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { usePopover, type Placement } from '../../internal/overlay';
import overlay from '../../internal/overlay.module.css';
import styles from './Tooltip.module.css';

export type TooltipProps = PropsOf<
  'div',
  {
    content: ReactNode;
    placement?: Placement;
    disabled?: boolean;
    /** Gap between trigger and tooltip, px. */
    distance?: number;
    /** Hover delay before showing, ms. */
    delay?: number;
  }
>;

/** Shows on hover and keyboard focus. Props go to the tooltip bubble. */
export function Tooltip({
  content,
  placement = 'top',
  disabled = false,
  distance = 8,
  delay = 300,
  children,
  className,
  style,
  ...rest
}: TooltipProps) {
  const pop = usePopover({ mode: 'manual', placement, distance });
  const id = useId();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const { setOpen } = pop;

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
        aria-describedby={pop.open ? id : undefined}
        onPointerEnter={() => show(delay)}
        onPointerLeave={hide}
        onFocus={() => show(0)}
        onBlur={hide}
      >
        {children}
      </span>
      <div
        role="tooltip"
        id={id}
        {...rest}
        {...pop.panelProps}
        className={cx(overlay.popover, styles.tooltip, className)}
        style={{ ...pop.panelProps.style, ...style }}
      >
        {content}
      </div>
    </span>
  );
}
