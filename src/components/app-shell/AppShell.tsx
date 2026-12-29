import { useEffect, type ReactNode } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { useDisclosure } from '../../hooks/useDisclosure';
import { Drawer } from '../drawer/Drawer';
import { MenuIcon } from '../icon/Icon';
import { NavRail } from '../nav-rail/NavRail';
import { TabBar } from '../tab-bar/TabBar';
import type { NavItem } from '../../internal/NavEntry';
import { SidebarDrawerContext } from '../../internal/sidebarDrawer';
import styles from './AppShell.module.css';

export type AppShellProps = PropsOf<
  'div',
  {
    /** Top bar content. A menu button for the mobile drawer is added at its start. */
    header?: ReactNode;
    /** Navigation, usually a <Sidebar>. Inline on wide screens, a drawer on narrow ones. */
    sidebar?: ReactNode;
    /**
     * App-style navigation: a TabBar at the bottom on narrow screens, a NavRail down the side on
     * wide ones. With a `sidebar` too, the sidebar takes the wide layout and `nav` only the
     * narrow one (no drawer). Items with `href` route through the LinkProvider.
     */
    nav?: NavItem[];
    /** Accessible name of the `nav` landmark. */
    navLabel?: string;
    /** Top of the NavRail, e.g. a wordmark. */
    navHeader?: ReactNode;
    /** Bottom of the NavRail. */
    navFooter?: ReactNode;
    /** Optional right-hand panel, hidden on narrow screens. */
    aside?: ReactNode;
    /** Under the main content. */
    footer?: ReactNode;
    /** Below this width the sidebar becomes a drawer. */
    breakpoint?: string;
    /** Label of the mobile menu button. */
    menuLabel?: string;
  }
>;

/**
 * Page frame: header, navigation, main content, optional aside and footer. Navigation is either
 * a `sidebar` (a drawer on narrow screens) or `nav` items (bottom tabs on narrow screens, a rail
 * on wide ones), or both. `main` is already padded, so put a `Stack` straight inside it.
 */
export function AppShell({
  header,
  sidebar,
  nav,
  navLabel,
  navHeader,
  navFooter,
  aside,
  footer,
  breakpoint = '48rem',
  menuLabel = 'Open navigation',
  children,
  className,
  ...rest
}: AppShellProps) {
  const wide = useMediaQuery(`(min-width: ${breakpoint})`, true);
  const drawer = useDisclosure();
  const { close } = drawer;
  useEffect(() => {
    if (wide) close();
  }, [wide, close]);
  // On narrow screens, bottom tabs replace the drawer when there are nav items.
  const drawerNav = Boolean(sidebar) && !wide && !nav;
  const side = wide ? (sidebar ?? (nav && <NavRail items={nav} header={navHeader} footer={navFooter} aria-label={navLabel} />)) : undefined;

  return (
    <div data-slot="app-shell" {...rest} className={cx(styles.shell, wide ? styles.wide : styles.narrow, className)}>
      {(header || drawerNav) && (
        <header className={styles.header}>
          {drawerNav && (
            <button type="button" className={styles.menu} aria-label={menuLabel} aria-expanded={drawer.isOpen} onClick={drawer.open}>
              <MenuIcon />
            </button>
          )}
          {header}
        </header>
      )}
      <div className={styles.body}>
        {side && <div className={styles.sidebar}>{side}</div>}
        <main className={styles.main}>{children}</main>
        {aside && wide && <aside className={styles.aside}>{aside}</aside>}
      </div>
      {footer && <footer className={styles.footer}>{footer}</footer>}
      {nav && !wide && <TabBar items={nav} aria-label={navLabel} />}
      {drawerNav && (
        <Drawer open={drawer.isOpen} onClose={drawer.close} placement="start" label="Navigation" noHeader flush>
          <div className={styles.drawerNav} onClick={(e) => (e.target as HTMLElement).closest('a, button') && drawer.close()}>
            <SidebarDrawerContext.Provider value={true}>{sidebar}</SidebarDrawerContext.Provider>
          </div>
        </Drawer>
      )}
    </div>
  );
}
