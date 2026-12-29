import type { ReactNode } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { useRovingFocus } from '../../internal/roving';
import { RoutedLink, useIsLinkActive } from '../link/LinkProvider';
import styles from './Dock.module.css';

export interface DockItem {
  key: string;
  icon: ReactNode;
  label: string;
  /** Marks the item current. With an `href`, a LinkProvider's `isActive` can decide instead. */
  active?: boolean;
  onClick?: () => void;
  /** Renders the item as a link (through the LinkProvider's component). */
  href?: string;
  /** With a LinkProvider `isActive`: match `href` exactly rather than as a prefix. */
  end?: boolean;
}

export type DockProps = PropsOf<'div', {
  /** The icons, in order. */
  items: DockItem[];
}>;

/** A row of round icon buttons (or links) with a hover-scale. Arrow keys move between them. */
export function Dock({ items, className, ...rest }: DockProps) {
  const roving = useRovingFocus({ itemSelector: 'button, a', orientation: 'horizontal', rovingTabIndex: true });
  const isActive = useIsLinkActive();
  return (
    <div role="toolbar" data-slot="dock" {...rest} className={cx(styles.dock, className)} onKeyDown={roving}>
      {items.map((item, i) => {
        const active = isActive(item.href, item.end, item.active);
        const shared = {
          tabIndex: i === 0 ? 0 : -1,
          className: cx(styles.item, active && styles.active),
          onClick: item.onClick,
          'aria-label': item.label,
          title: item.label,
        };
        return item.href !== undefined ? (
          <RoutedLink key={item.key} href={item.href} {...shared} aria-current={active ? 'page' : undefined}>
            {item.icon}
          </RoutedLink>
        ) : (
          <button key={item.key} type="button" {...shared} aria-current={active || undefined}>
            {item.icon}
          </button>
        );
      })}
    </div>
  );
}
