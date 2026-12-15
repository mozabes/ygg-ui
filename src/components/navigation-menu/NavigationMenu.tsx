import type { PropsOf } from '../../internal/props';
import { Dropdown } from '../dropdown/Dropdown';
import { Menu, MenuItem } from '../menu/Menu';
import { Link } from '../link/Link';
import styles from './NavigationMenu.module.css';

export interface NavigationMenuLink {
  label: string;
  href?: string;
  /** A line under the label, in the dropdown. */
  description?: string;
}

export interface NavigationMenuItem extends NavigationMenuLink {
  /** Links in a dropdown. The item itself is then a button, not a link. */
  items?: NavigationMenuLink[];
}

export type NavigationMenuProps = PropsOf<
  'nav',
  {
    /** The top-level links, in order. */
    items: NavigationMenuItem[];
  }
>;

/**
 * Horizontal site navigation; items with `items` open a dropdown.
 *
 * Parts, for styling: `navigation-menu-list`, `navigation-menu-trigger`.
 */
export function NavigationMenu({ items, className, ...rest }: NavigationMenuProps) {
  return (
    <nav data-slot="navigation-menu" {...rest} className={className}>
      <ul data-slot="navigation-menu-list" className={styles.list}>
        {items.map((item) => (
          <li key={item.label} className={styles.item}>
            {item.items ? (
              <Dropdown
                trigger={
                  <button type="button" data-slot="navigation-menu-trigger" className={styles.trigger}>
                    {item.label}
                  </button>
                }
              >
                <Menu>
                  {item.items.map((sub) => (
                    <MenuItem key={sub.label} href={sub.href} label={
                      sub.description ? (
                        <>
                          <span className={styles.linkLabel}>{sub.label}</span>
                          <span className={styles.description}>{sub.description}</span>
                        </>
                      ) : sub.label
                    } />
                  ))}
                </Menu>
              </Dropdown>
            ) : (
              <Link variant="muted" href={item.href}>
                {item.label}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
