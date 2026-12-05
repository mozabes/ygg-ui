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

/** Right-click (or the context-menu key) on `children` opens `menu` at the pointer. */
export function ContextMenu({ menu, disabled = false, children, className, onContextMenu, ...rest }: ContextMenuProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const el = panelRef.current;
    if (!el) return;
    if (!pos) {
      if (el.matches(':popover-open')) el.hidePopover();
      return;
    }
    if (!el.matches(':popover-open')) el.showPopover();
    // Keep it on screen.
    const r = el.getBoundingClientRect();
    const x = Math.max(4, Math.min(pos.x, window.innerWidth - r.width - 4));
    const y = Math.max(4, Math.min(pos.y, window.innerHeight - r.height - 4));
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    focusMenuItem(el);
  }, [pos]);

  useEffect(() => {
    const el = panelRef.current;
    if (!el) return;
    const onToggle = (e: Event) => (e as ToggleEvent).newState === 'closed' && setPos(null);
    el.addEventListener('toggle', onToggle);
    return () => el.removeEventListener('toggle', onToggle);
  }, []);

  useEffect(() => {
    if (!pos) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setPos(null);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [pos]);

  const ctx = useMemo(() => ({ close: () => setPos(null) }), []);

  return (
    <div
      {...rest}
      className={cx(styles.area, className)}
      onContextMenu={(e) => {
        onContextMenu?.(e);
        if (disabled || e.defaultPrevented) return;
        e.preventDefault();
        setPos({ x: e.clientX, y: e.clientY });
      }}
    >
      {children}
      <div ref={panelRef} popover="auto" className={cx(overlay.popover, overlay.panel, styles.panel)}>
        <MenuContext.Provider value={ctx}>{menu}</MenuContext.Provider>
      </div>
    </div>
  );
}
