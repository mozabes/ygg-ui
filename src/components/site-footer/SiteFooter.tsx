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
    /** Columns of links. Leave out (with `brand`) for a one-line footer: just the fine print and `end`. */
    columns?: SiteFooterColumn[];
    /** Align the content to a `Container` of this size (`true` is `large`), like `Navbar contained`. */
    contained?: boolean | ContainerSize;
    /** The fine print row: copyright, licence, version. */
    children?: ReactNode;
    /** Fine print at the far end of the same row: credits, data sources, a version. */
    end?: ReactNode;
  }
>;

/**
 * A site footer: a brand, columns of links, and a fine-print row with an optional `end`. With no
 * `columns` and no `brand` it is one line under the rule: `children` at the start, `end` at the end.
 * Internal links use the router. Optional tokens: `--ygg-site-footer-border` (the rule, default the
 * panel border), `--ygg-site-footer-padding-block`, and `--ygg-site-footer-fine-color` /
 * `--ygg-site-footer-fine-size` for the fine print (default faint, x-small).
 */
export function SiteFooter({ brand, columns = [], contained = false, children, end, className, ...rest }: SiteFooterProps) {
  const simple = columns.length === 0 && !brand;
  const content = (
    <>
      {!simple && (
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
      )}
      {(children || end) && (
        <div className={styles.fine}>
          {children && <div>{children}</div>}
          {end && <div className={styles.end}>{end}</div>}
        </div>
      )}
    </>
  );
  return (
    <footer data-slot="site-footer" {...rest} className={cx(styles.footer, simple && styles.simple, className)}>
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
