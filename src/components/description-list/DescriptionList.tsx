import type { ReactNode } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import styles from './DescriptionList.module.css';

export interface DescriptionItem {
  term: ReactNode;
  description: ReactNode;
}

export type DescriptionListProps = PropsOf<
  'dl',
  {
    items: DescriptionItem[];
    /** `horizontal`: term and value side by side; `vertical`: stacked; `grid`: tiles. */
    layout?: 'horizontal' | 'vertical' | 'grid';
    /** Lines between rows. */
    divided?: boolean;
  }
>;

/** Key/value pairs, e.g. a record's details. */
export function DescriptionList({ items, layout = 'horizontal', divided = true, className, ...rest }: DescriptionListProps) {
  return (
    <dl {...rest} className={cx(styles.list, styles[layout], divided && styles.divided, className)}>
      {items.map((item, i) => (
        <div key={i} className={styles.row}>
          <dt className={styles.term}>{item.term}</dt>
          <dd className={styles.description}>{item.description}</dd>
        </div>
      ))}
    </dl>
  );
}
