import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import styles from './SimpleTable.module.css';

export type SimpleTableProps = PropsOf<
  'table',
  {
    density?: 'compact' | 'normal' | 'relaxed';
    striped?: boolean;
    /** Frame the whole table with a border. */
    bordered?: boolean;
    caption?: React.ReactNode;
  }
>;

/**
 * A styled native `<table>` for documentation-style data: you write the `<thead>`, `<tbody>`, `<tr>`,
 * `<th>` and `<td>` yourself, so cells can hold anything. It scrolls sideways inside its frame when
 * too wide. For sorting, selection or rows driven by data, use `Table`. Right-align a numeric
 * column with `data-align="end"` on its cells.
 */
export function SimpleTable({ density = 'normal', striped = false, bordered = true, caption, className, children, ...rest }: SimpleTableProps) {
  return (
    <div className={cx(styles.frame, bordered && styles.bordered)}>
      <table {...rest} className={cx(styles.table, styles[density], striped && styles.striped, className)}>
        {caption && <caption className={styles.caption}>{caption}</caption>}
        {children}
      </table>
    </div>
  );
}
