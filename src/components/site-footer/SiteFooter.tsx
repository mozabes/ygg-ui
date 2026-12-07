import type { ReactNode } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { Container, type ContainerSize } from '../container/Container';
import { Link } from '../link/Link';
import styles from './SiteFooter.module.css';

export interface SiteFooterLink {
  label: ReactNode;
  href: string;
  /** Opens in a new tab with an icon. */
  external?: boolean;
}
export interface SiteFooterColumn {
  title: ReactNode;
  links: SiteFooterLink[];
}

export type SiteFooterProps = PropsOf<
  'footer',
  {
    /** Name or logo on the left, above the columns' row. */
    brand?: ReactNode;
    columns: SiteFooterColumn[];
    /** Align the content to a `Container` of this size (`true` is `large`), like `Navbar contained`. */
    contained?: boolean | ContainerSize;
    /** The fine print row: copyright, licence, version. */
    children?: ReactNode;
  }
>;

/** A site footer: a brand, columns of links, and a fine-print row. Internal links use the router. */
export function SiteFooter({ brand, columns, contained = false, children, className, ...rest }: SiteFooterProps) {
  const content = (
    <>
      <div className={styles.top}>
        {brand && <div className={styles.brand}>{brand}</div>}
        <div className={styles.columns}>
          {columns.map((col, i) => (
            <nav key={i} className={styles.column} aria-label={typeof col.title === 'string' ? col.title : undefined}>
              <h2 className={styles.heading}>{col.title}</h2>
              <ul className={styles.list}>
                {col.links.map((l, k) => (
                  <li key={k}>
                    <Link href={l.href} external={l.external} variant="muted" className={styles.link}>
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </div>
      {children && <div className={styles.fine}>{children}</div>}
    </>
  );
  return (
    <footer {...rest} className={cx(styles.footer, className)}>
      {contained ? (
        <Container size={contained === true ? 'large' : contained} className={styles.inner}>
          {content}
        </Container>
      ) : (
        content
      )}
    </footer>
  );
}
