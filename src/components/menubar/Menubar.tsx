import { Fragment, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { mergeRefs } from '../../internal/refs';
import { useRovingFocus } from '../../internal/roving';
import { Dropdown } from '../dropdown/Dropdown';
import { Menu, MenuDivider, MenuItem } from '../menu/Menu';
import styles from './Menubar.module.css';

export interface MenubarAction {
  label: string;
  onClick?: () => void;
  href?: string;
  disabled?: boolean;
  /** Draw a divider above this item. */
  divider?: boolean;
  shortcut?: ReactNode;
  checked?: boolean;
  /** A submenu. */
  items?: MenubarAction[];
}

export interface MenubarMenu {
  label: string;
  items: MenubarAction[];
}

export type MenubarProps = PropsOf<
  'div',
  {
    /** The menus along the bar, in order. */
    menus: MenubarMenu[];
  }
>;

function renderItems(items: MenubarAction[]) {
  return items.map((item, i) => (
    <Fragment key={i}>
      {item.divider && i > 0 && <MenuDivider />}
      <MenuItem
        label={item.label}
        href={item.href}
        disabled={item.disabled}
        shortcut={item.shortcut}
        checked={item.checked}
        onSelect={item.onClick}
        submenu={item.items ? renderItems(item.items) : undefined}
      />
    </Fragment>
  ));
}

/**
 * Desktop-app style menu bar. Left/Right move along the bar (and switch menus while one is
 * open), Down or Enter opens, Escape closes. Once a menu is open, hovering another label opens it.
 */
export function Menubar({ menus, className, onKeyDown, ref, ...rest }: MenubarProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const bar = useRef<HTMLDivElement>(null);
  const roving = useRovingFocus({ itemSelector: '[role="menuitem"]', orientation: 'horizontal', rovingTabIndex: true });

  const triggers = () => Array.from(bar.current?.querySelectorAll<HTMLElement>(`.${styles.trigger}`) ?? []);

  const handleKey = (e: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e);
    if (openIndex !== null && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
      e.preventDefault();
      const next = (openIndex + (e.key === 'ArrowRight' ? 1 : -1) + menus.length) % menus.length;
      setOpenIndex(next);
      const t = triggers()[next];
      if (t) {
        for (const other of triggers()) other.tabIndex = other === t ? 0 : -1;
      }
      return;
    }
    if (openIndex === null) roving(e);
  };

  return (
    <div ref={mergeRefs(ref, bar)} role="menubar" data-slot="menubar" aria-orientation="horizontal" {...rest} className={cx(styles.bar, className)} onKeyDown={handleKey}>
      {menus.map((menu, i) => (
        <Dropdown
          key={menu.label}
          open={openIndex === i}
          onOpenChange={(open) => setOpenIndex((cur) => (open ? i : cur === i ? null : cur))}
          placement="bottom-start"
          trigger={
            <button
              type="button"
              role="menuitem"
              aria-haspopup="menu"
              tabIndex={i === 0 ? 0 : -1}
              className={styles.trigger}
              onPointerEnter={() => openIndex !== null && openIndex !== i && setOpenIndex(i)}
            >
              {menu.label}
            </button>
          }
        >
          <Menu>{renderItems(menu.items)}</Menu>
        </Dropdown>
      ))}
    </div>
  );
}
