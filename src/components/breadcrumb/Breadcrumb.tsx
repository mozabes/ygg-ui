import { Children, type ReactNode } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { RoutedLink } from '../link/LinkProvider';
import styles from './Breadcrumb.module.css';

export type BreadcrumbItemProps = PropsOf<
  'a',
  {
    /** Omit for the current page: it renders as plain text with aria-current. */
    href?: string;
  }
>;

/** One step of a Breadcrumb. Without `href` it is the current page. */
export function BreadcrumbItem({ href, className, children, ...rest }: BreadcrumbItemProps) {
  if (href) {
    return (
      <RoutedLink data-slot="breadcrumb-item" {...rest} href={href} className={cx(styles.link, className)}>
        {children}
      </RoutedLink>
    );
  }
  return (
    <span data-slot="breadcrumb-item" aria-current="page" className={cx(styles.current, className)}>
      {children}
    </span>
  );
}

export type BreadcrumbProps = PropsOf<
  'nav',
  {
    /** Between the links. Default: a chevron. */
    separator?: ReactNode;
  }
>;

const chevron = (
  <svg viewBox="0 0 24 24" className={styles.separatorSvg} aria-hidden="true">
    <polyline points="9 18 15 12 9 6" />
  </svg>
);

/** Trail of links back up the hierarchy. Children are `BreadcrumbItem`s. */
export function Breadcrumb({ separator = chevron, children, className, ...rest }: BreadcrumbProps) {
  const items = Children.toArray(children);
  return (
    <nav aria-label="Breadcrumb" data-slot="breadcrumb" {...rest} className={cx(styles.breadcrumb, className)}>
      <ol className={styles.list}>
        {items.map((item, i) => (
          <li key={i} className={styles.item}>
            {item}
            {i < items.length - 1 && (
              <span className={styles.separator} aria-hidden="true">
                {separator}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
