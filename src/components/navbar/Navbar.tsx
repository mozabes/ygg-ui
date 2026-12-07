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
  }
>;

/** Top navigation bar: brand, links and end content, collapsing on a phone. */
export function Navbar({ brand, actions, sticky = false, contained = false, plainLinks = false, linksAlign = 'start', wrapLinks = false, children, className, ...rest }: NavbarProps) {
  const content = (
    <>
      {brand && <div className={styles.brand}>{brand}</div>}
      <nav className={cx(styles.nav, linksAlign === 'end' && styles.navEnd)}>{children}</nav>
      {actions && <div className={styles.actions}>{actions}</div>}
    </>
  );
  return (
    <header {...rest} className={cx(styles.navbar, contained && styles.contained, sticky && styles.sticky, plainLinks && styles.plain, wrapLinks && styles.wrap, className)}>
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
