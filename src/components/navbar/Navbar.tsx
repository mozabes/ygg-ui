import type { ReactNode } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { Container, type ContainerSize } from '../container/Container';
import styles from './Navbar.module.css';

export type NavbarProps = PropsOf<
  'header',
  {
    brand?: ReactNode;
    actions?: ReactNode;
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
 */
export function Navbar({ brand, actions, sticky = false, contained = false, plainLinks = false, linksAlign = 'start', wrapLinks = false, stacked = false, navLabel, children, className, ...rest }: NavbarProps) {
  const nav = <nav aria-label={navLabel} className={cx(styles.nav, linksAlign === 'end' && styles.navEnd)}>{children}</nav>;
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
    </>
  );
  return (
    <header {...rest} className={cx(styles.navbar, contained && styles.contained, sticky && styles.sticky, plainLinks && styles.plain, wrapLinks && styles.wrap, stacked && styles.stacked, className)}>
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
