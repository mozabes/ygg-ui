import { useEffect, useId, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { cx } from '../../internal/cx';
import { useMergedRefs } from '../../internal/refs';
import { Button } from '../button/Button';
import { MenuIcon } from '../icon/Icon';
import type { PropsOf } from '../../internal/props';
import { Container, type ContainerSize } from '../container/Container';
import styles from './Navbar.module.css';

export type NavbarProps = PropsOf<
  'header',
  {
    /** Logo or name, at the start. */
    brand?: ReactNode;
    /** Buttons or an account menu, at the end. */
    actions?: ReactNode;
    /** Stay at the top while the page scrolls. */
    sticky?: boolean;
    /**
     * Keep the bar's background full width but align its content to a `Container` of this size
     * (`true` is `large`), so the brand lines up with the page below.
     */
    contained?: boolean | ContainerSize;
    /** Nav links without the underline and without the external-link icon. */
    plainLinks?: boolean;
    /** Where the links sit: after the brand (`start`, default) or against the actions (`end`). */
    linksAlign?: 'start' | 'end';
    /** On a phone, give the links their own row under the brand instead of squeezing them. */
    wrapLinks?: boolean;
    /**
     * On a phone, put the links behind a menu button at the end of the bar; it opens them as a list
     * under the bar, and following a link, Escape or a click outside closes it. Wins over
     * `wrapLinks`; not with `stacked`.
     */
    collapseLinks?: boolean;
    /**
     * Two rows at every width, like a newspaper masthead: brand and actions on top, the links on
     * their own row beneath, with a rule between (`--ygg-navbar-divider`).
     */
    stacked?: boolean;
    /** Accessible name for the links' `<nav>`, when the page has more than one (`"Main"`). */
    navLabel?: string;
  }
>;

/**
 * Top navigation bar: brand, links and end content, collapsing on a phone. `stacked` puts the links
 * on a row of their own. Links show as current from their `aria-current` (`useIsLinkActive` decides
 * it). Optional tokens: `--ygg-navbar-background`, `--ygg-navbar-padding`, `--ygg-navbar-gap` (between
 * links), `--ygg-navbar-border` (bottom edge), `--ygg-navbar-divider` and `--ygg-navbar-stack-space`
 * (the rule between stacked rows, and the space either side of it), `--ygg-navbar-link-color`, `--ygg-navbar-link-hover-color`, `--ygg-navbar-active-color`
 * and `--ygg-navbar-active-decoration` (links and the current link, with `plainLinks`).
 * `collapseLinks` moves the links behind a menu button on a phone.
 */
export function Navbar({ brand, actions, sticky = false, contained = false, plainLinks = false, linksAlign = 'start', wrapLinks = false, collapseLinks = false, stacked = false, navLabel, children, className, ref, ...rest }: NavbarProps) {
  const collapse = collapseLinks && !stacked;
  const [open, setOpen] = useState(false);
  const navId = useId();
  const headerRef = useRef<HTMLElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const setHeaderRef = useMergedRefs(ref, headerRef);

  // While the phone menu is open: Escape closes it (focus back on the button), a click outside closes it.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    const onPointer = (e: PointerEvent) => {
      if (!headerRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
    };
  }, [open]);

  // Following a link closes the menu (client-side routing keeps the bar mounted).
  const onNavClick = collapse ? (e: MouseEvent<HTMLElement>) => {
    if ((e.target as HTMLElement).closest('a')) setOpen(false);
  } : undefined;

  const nav = (
    <nav id={collapse ? navId : undefined} aria-label={navLabel} onClick={onNavClick} className={cx(styles.nav, linksAlign === 'end' && styles.navEnd)}>
      {children}
    </nav>
  );
  const menuButton = collapse && (
    <Button
      ref={buttonRef}
      circle
      variant="text"
      className={styles.menuButton}
      aria-label={navLabel ? `${navLabel} menu` : 'Menu'}
      aria-expanded={open}
      aria-controls={navId}
      onClick={() => setOpen((o) => !o)}
    >
      <MenuIcon />
    </Button>
  );
  const content = stacked ? (
    <>
      <div className={styles.top}>
        {brand && <div className={styles.brand}>{brand}</div>}
        {actions && <div className={styles.actions}>{actions}</div>}
      </div>
      {nav}
    </>
  ) : (
    <>
      {brand && <div className={styles.brand}>{brand}</div>}
      {nav}
      {actions && <div className={styles.actions}>{actions}</div>}
      {menuButton}
    </>
  );
  return (
    <header data-slot="navbar" {...rest} ref={setHeaderRef} className={cx(styles.navbar, contained && styles.contained, sticky && styles.sticky, plainLinks && styles.plain, wrapLinks && !collapse && styles.wrap, collapse && styles.collapse, collapse && open && styles.open, stacked && styles.stacked, className)}>
      {contained ? (
        <Container size={contained === true ? 'large' : contained} className={styles.inner}>
          {content}
        </Container>
      ) : (
        content
      )}
    </header>
  );
}
