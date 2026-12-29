import type { ReactNode } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { RoutedLink } from '../link/LinkProvider';
import styles from './PrevNext.module.css';

export interface PrevNextLink {
  href: string;
  /** The page's title. */
  title: ReactNode;
  /** Small text above the title. Default "Previous" / "Next". */
  label?: ReactNode;
}

export type PrevNextProps = PropsOf<'nav', {
  /** The page before. Leave out on the first page. */
  previous?: PrevNextLink;
  /** The page after. Leave out on the last page. */
  next?: PrevNextLink;
}>;

/** Previous / next page links at the foot of a docs page. Routes through the LinkProvider. */
export function PrevNext({ previous, next, className, ...rest }: PrevNextProps) {
  return (
    <nav aria-label="Previous and next pages" data-slot="prev-next" {...rest} className={cx(styles.nav, className)}>
      {previous ? (
        <RoutedLink href={previous.href} rel="prev" className={styles.link}>
          <small className={styles.label}>{previous.label ?? 'Previous'}</small>
          <span className={styles.title}>{previous.title}</span>
        </RoutedLink>
      ) : (
        <span />
      )}
      {next ? (
        <RoutedLink href={next.href} rel="next" className={cx(styles.link, styles.next)}>
          <small className={styles.label}>{next.label ?? 'Next'}</small>
          <span className={styles.title}>{next.title}</span>
        </RoutedLink>
      ) : (
        <span />
      )}
    </nav>
  );
}
