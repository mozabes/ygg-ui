import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { Dropdown } from '../dropdown/Dropdown';
import { Menu, MenuItem } from '../menu/Menu';
import { Link } from '../link/Link';
import styles from './NavigationMenu.module.css';

export interface NavigationMenuLink {
  label: string;
  href?: string;
  description?: string;
}

export interface NavigationMenuItem extends NavigationMenuLink {
  items?: NavigationMenuLink[];
}

export type NavigationMenuProps = PropsOf<'nav', { items: NavigationMenuItem[] }>;

/** Horizontal site navigation; items with `items` open a dropdown. */
export function NavigationMenu({ items, className, ...rest }: NavigationMenuProps) {
  return (
    <nav {...rest} className={className}>
      <ul className={styles.list}>
        {items.map((item) => (
          <li key={item.label} className={styles.item}>
            {item.items ? (
              <Dropdown
                trigger={
                  <button type="button" className={styles.trigger}>
                    {item.label}
                  </button>
                }
              >
                <Menu>
                  {item.items.map((sub) => (
                    <MenuItem key={sub.label} label={sub.label} href={sub.href} />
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
