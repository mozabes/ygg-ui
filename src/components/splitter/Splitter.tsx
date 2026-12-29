import { Children, useRef, type KeyboardEvent, type PointerEvent } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { mergeRefs } from '../../internal/refs';
import type { StyleWithVars } from '../../internal/overlay';
import { useControllableState } from '../../hooks/useControllableState';
import styles from './Splitter.module.css';

export type SplitterProps = Omit<PropsOf<'div'>, 'onChange' | 'defaultValue'> & {
  /** Panes side by side (`horizontal`) or stacked. */
  orientation?: 'horizontal' | 'vertical';
  /** Size of the first pane, in % of the container (controlled). */
  value?: number;
  /** Starting size when uncontrolled; double-clicking the handle goes back to it. */
  defaultValue?: number;
  /** Fires with the new percentage while dragging. */
  onChange?: (percent: number) => void;
  /** Smallest size of the first pane, %. */
  min?: number;
  /** Largest size of the first pane, %. */
  max?: number;
  /** Accessible name of the handle. */
  handleLabel?: string;
  /**
   * Hide one pane (and the handle) so the other fills the container. Both panes stay mounted,
   * so state inside the hidden one (a canvas, an editor) survives being collapsed.
   */
  collapsed?: 'first' | 'second' | false;
};

/**
 * Two resizable panes (the first two children). Drag the handle, or focus it and use the
 * arrow keys (Shift for bigger steps); Home/End jump to min/max.
 */
export function Splitter({
  orientation = 'horizontal',
  value,
  defaultValue = 50,
  onChange,
  min = 10,
  max = 90,
  handleLabel = 'Resize',
  collapsed = false,
  children,
  className,
  style,
  ref,
  ...rest
}: SplitterProps) {
  const [pct, setPct] = useControllableState({ value, defaultValue, onChange });
  const box = useRef<HTMLDivElement>(null);
  const [first, second] = Children.toArray(children);
  const horizontal = orientation === 'horizontal';
  const clamp = (n: number) => Math.min(max, Math.max(min, n));

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId) || !box.current) return;
    const r = box.current.getBoundingClientRect();
    setPct(clamp(horizontal ? ((e.clientX - r.left) / r.width) * 100 : ((e.clientY - r.top) / r.height) * 100));
  };
  const onKeyDown = (e: KeyboardEvent) => {
    const step = e.shiftKey ? 10 : 2;
    const dec = horizontal ? 'ArrowLeft' : 'ArrowUp';
    const inc = horizontal ? 'ArrowRight' : 'ArrowDown';
    const next = e.key === dec ? pct - step : e.key === inc ? pct + step : e.key === 'Home' ? min : e.key === 'End' ? max : null;
    if (next === null) return;
    e.preventDefault();
    setPct(clamp(next));
  };

  return (
    <div
      data-slot="splitter"
      {...rest}
      ref={mergeRefs(ref, box)}
      className={cx(styles.splitter, styles[orientation], collapsed && styles[`collapsed-${collapsed}`], className)}
      style={{ '--ygg-split': `${pct}%`, ...style } as StyleWithVars}
    >
      <div className={styles.pane}>{first}</div>
      <div
        role="separator"
        tabIndex={0}
        aria-orientation={horizontal ? 'vertical' : 'horizontal'}
        aria-valuenow={Math.round(pct)}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-label={handleLabel}
        className={styles.handle}
        hidden={!!collapsed}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onKeyDown={onKeyDown}
        onDoubleClick={() => setPct(defaultValue)}
      />
      <div className={styles.pane}>{second}</div>
    </div>
  );
}
