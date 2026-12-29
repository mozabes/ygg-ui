import type { ReactNode } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import styles from './FilterBar.module.css';

export type FilterBarProps = PropsOf<
  'div',
  {
    /** The search box, usually a `SearchInput`. It comes first and takes the spare width. */
    search?: ReactNode;
    /** Kept at the far end: a count, a "Clear" button, a view switch. */
    end?: ReactNode;
  }
>;

/**
 * The controls above a list: a search box, then Selects and ToggleGroups, then anything that belongs
 * at the far end. Everything wraps on a phone.
 */
export function FilterBar({ search, end, children, className, ...rest }: FilterBarProps) {
  return (
    <div role="group" aria-label="Filters" data-slot="filter-bar" {...rest} className={cx(styles.bar, className)}>
      {search !== undefined && <div className={styles.search}>{search}</div>}
      {children}
      {end !== undefined && <div className={styles.end}>{end}</div>}
    </div>
  );
}
