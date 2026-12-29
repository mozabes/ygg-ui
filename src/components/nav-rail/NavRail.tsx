import type { ReactNode } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { NavEntry, navKey, type NavItem } from '../../internal/NavEntry';
import styles from './NavRail.module.css';

export type NavRailProps = PropsOf<
  'nav',
  {
    /** The destinations, in order. */
    items: NavItem[];
    /** Above the items, e.g. a logo or wordmark. */
    header?: ReactNode;
    /** Pinned to the bottom, e.g. a settings item or account menu. */
    footer?: ReactNode;
  }
>;

/**
 * Wide-screen counterpart of TabBar: the same items stacked down a narrow column, icon over
 * label. Sticky and full height. For a wider column with labels beside icons, use Sidebar.
 */
export function NavRail({ items, header, footer, className, style, 'aria-label': ariaLabel = 'Main', ...rest }: NavRailProps) {
  return (
    <div data-slot="nav-rail" className={cx(styles.rail, className)} style={style}>
      {header !== undefined && <div className={styles.header}>{header}</div>}
      <nav {...rest} aria-label={ariaLabel} className={styles.items}>
        {items.map((item) => (
          <NavEntry key={navKey(item)} item={item} classes={styles} />
        ))}
      </nav>
      {footer !== undefined && <div className={styles.footer}>{footer}</div>}
    </div>
  );
}
