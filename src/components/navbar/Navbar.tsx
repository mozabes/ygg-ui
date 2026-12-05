import type { ReactNode } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import styles from './Navbar.module.css';

export type NavbarProps = PropsOf<'header', { brand?: ReactNode; actions?: ReactNode; sticky?: boolean }>;

export function Navbar({ brand, actions, sticky = false, children, className, ...rest }: NavbarProps) {
  return (
    <header {...rest} className={cx(styles.navbar, sticky && styles.sticky, className)}>
      {brand && <div className={styles.brand}>{brand}</div>}
      <nav className={styles.nav}>{children}</nav>
      {actions && <div className={styles.actions}>{actions}</div>}
    </header>
  );
}
