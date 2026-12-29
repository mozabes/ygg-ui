import type { ReactNode } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import styles from './List.module.css';

export type ListProps = PropsOf<
  'ul',
  {
    /** The items, in order. */
    items: ReactNode[];
    /** Number the items. */
    ordered?: boolean;
  }
>;

/** A plain bulleted or numbered list. For rows with slots and dividers use `RowList`. */
export function List({ items, ordered = false, className, ...rest }: ListProps) {
  const Tag = (ordered ? 'ol' : 'ul') as 'ul';
  return (
    <Tag data-slot="list" {...rest} className={cx(styles.list, className)}>
      {items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </Tag>
  );
}
