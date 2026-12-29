import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import overlay from '../../internal/overlay.module.css';
import { MenuContext, focusMenuItem } from '../menu/Menu';
import styles from './ContextMenu.module.css';

export type ContextMenuProps = PropsOf<
  'div',
  {
    /** The menu to show, usually a `<Menu>`. */
    menu: ReactNode;
    disabled?: boolean;
  }
>;

/** How long a finger rests before the menu opens, ms, and how far it may wander, px. */
const HOLD = 500;
const SLOP = 10;

/**
 * Right-click, a long press, or the context-menu key on `children` opens `menu` at that point. Escape
 * and a press outside close it.
 */
export function ContextMenu({ menu, disabled = false, children, className, onContextMenu, onPointerDown, onPointerMove, onPointerUp, onPointerCancel, onClickCapture, ...rest }: ContextMenuProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const hold = useRef<{ timer: ReturnType<typeof setTimeout>; x: number; y: number } | null>(null);
  // The finger that opened the menu also clicks what is under it when it lifts.
  const swallowClick = useRef(false);

  const letGo = () => {
    clearTimeout(hold.current?.timer);
    hold.current = null;
  };
  useEffect(() => letGo, []);

  useEffect(() => {
    const el = panelRef.current;
    if (!el || !pos) return;
    // Manual, not auto: Linux and macOS open on the press, and an auto popover takes the release for
    // a click outside it. So closing, and giving the focus back, are done here.
    const before = document.activeElement as HTMLElement | null;
    el.showPopover();
    // Keep it on screen.
    const r = el.getBoundingClientRect();
    const x = Math.max(4, Math.min(pos.x, window.innerWidth - r.width - 4));
    const y = Math.max(4, Math.min(pos.y, window.innerHeight - r.height - 4));
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    focusMenuItem(el);

    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setPos(null);
    const onDown = (e: PointerEvent) => !el.contains(e.target as Node) && setPos(null);
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onDown, true);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onDown, true);
      if (el.contains(document.activeElement)) before?.focus({ preventScroll: true });
      // Closing a manual popover leaves an open submenu behind.
      for (const sub of el.querySelectorAll<HTMLElement>(':popover-open')) sub.hidePopover();
      if (el.matches(':popover-open')) el.hidePopover();
    };
  }, [pos]);

  const ctx = useMemo(() => ({ close: () => setPos(null) }), []);
  const inPanel = (e: { target: EventTarget }) => !!panelRef.current?.contains(e.target as Node);

  return (
    <div
      data-slot="context-menu"
      {...rest}
      className={cx(styles.area, !disabled && styles.pressable, className)}
      onContextMenu={(e) => {
        onContextMenu?.(e);
        if (disabled || e.defaultPrevented) return;
        e.preventDefault();
        if (inPanel(e)) return;
        letGo();
        setPos({ x: e.clientX, y: e.clientY });
      }}
      // iOS has no contextmenu event, so a long press is timed here.
      onPointerDown={(e) => {
        onPointerDown?.(e);
        letGo();
        swallowClick.current = false;
        if (disabled || e.defaultPrevented || e.pointerType !== 'touch' || !e.isPrimary || inPanel(e)) return;
        const { clientX: x, clientY: y } = e;
        hold.current = {
          x,
          y,
          timer: setTimeout(() => {
            swallowClick.current = true;
            setPos({ x, y });
          }, HOLD),
        };
      }}
      onPointerMove={(e) => {
        onPointerMove?.(e);
        if (hold.current && Math.hypot(e.clientX - hold.current.x, e.clientY - hold.current.y) > SLOP) letGo();
      }}
      onPointerUp={(e) => {
        onPointerUp?.(e);
        letGo();
      }}
      onPointerCancel={(e) => {
        onPointerCancel?.(e);
        letGo();
      }}
      onClickCapture={(e) => {
        onClickCapture?.(e);
        if (!swallowClick.current || inPanel(e)) return;
        swallowClick.current = false;
        e.preventDefault();
        e.stopPropagation();
      }}
    >
      {children}
      <div ref={panelRef} popover="manual" className={cx(overlay.popover, overlay.panel, overlay.scroll, styles.panel)}>
        <MenuContext.Provider value={ctx}>{menu}</MenuContext.Provider>
      </div>
    </div>
  );
}
