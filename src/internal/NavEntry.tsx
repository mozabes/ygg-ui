import type { ReactNode } from 'react';
import { RoutedLink, useIsLinkActive } from '../components/link/LinkProvider';

/** One destination in a TabBar, NavRail or AppShell `nav`. */
export interface NavItem {
  /** Stable key; defaults to `href`, then `label`. */
  id?: string;
  label: string;
  icon?: ReactNode;
  /** Renders the item as a link (through the LinkProvider's component). */
  href?: string;
  /** With a LinkProvider `isActive`: match `href` exactly rather than as a prefix. */
  end?: boolean;
  /** Marks the item current, overriding the LinkProvider's `isActive`. */
  active?: boolean;
  onClick?: () => void;
  /** A count or dot shown on the icon, e.g. `<Badge>`. */
  badge?: ReactNode;
}

export const navKey = (item: NavItem) => item.id ?? item.href ?? item.label;

/** A CSS module with `item`, `icon`, `label` and `badge` classes. */
type Classes = Record<string, string>;

/** Renders a NavItem as a link (with `href`) or a button, with `aria-current` when active. */
export function NavEntry({ item, classes }: { item: NavItem; classes: Classes }) {
  const active = useIsLinkActive()(item.href, item.end ?? false, item.active);
  const body = (
    <>
      {item.icon !== undefined && (
        <span className={classes.icon}>
          {item.icon}
          {item.badge !== undefined && <span className={classes.badge}>{item.badge}</span>}
        </span>
      )}
      <span className={classes.label}>{item.label}</span>
    </>
  );
  if (item.href !== undefined) {
    return (
      <RoutedLink href={item.href} className={classes.item} aria-current={active ? 'page' : undefined} onClick={item.onClick}>
        {body}
      </RoutedLink>
    );
  }
  return (
    <button type="button" className={classes.item} aria-current={active ? 'page' : undefined} onClick={item.onClick}>
      {body}
    </button>
  );
}
