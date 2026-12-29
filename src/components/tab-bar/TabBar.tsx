import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { NavEntry, navKey, type NavItem } from '../../internal/NavEntry';
import styles from './TabBar.module.css';

export type { NavItem };

export type TabBarProps = PropsOf<
  'nav',
  {
    /** The destinations, in order. Five at most fit a phone. */
    items: NavItem[];
    /**
     * `sticky` (default) pins it to the bottom of its scrolling ancestor, so it works as the
     * last child of a full-height column. `fixed` pins it to the viewport; `static` doesn't pin.
     */
    position?: 'sticky' | 'fixed' | 'static';
    /** Hide the text labels (icons only). Keep labels when there's room: they are faster to read. */
    hideLabels?: boolean;
  }
>;

/**
 * Phone navigation: a bar of icon-over-label destinations in thumb reach at the bottom of the
 * screen. Items with `href` render through the LinkProvider's component. Pads for the home
 * indicator (`safe-area-inset-bottom`). On wide screens use a NavRail, or AppShell's `nav`.
 */
export function TabBar({ items, position = 'sticky', hideLabels = false, className, 'aria-label': ariaLabel = 'Main', ...rest }: TabBarProps) {
  return (
    <nav data-slot="tab-bar" {...rest} aria-label={ariaLabel} className={cx(styles.bar, styles[position], hideLabels && styles.iconsOnly, className)}>
      {items.map((item) => (
        <NavEntry key={navKey(item)} item={item} classes={styles} />
      ))}
    </nav>
  );
}
