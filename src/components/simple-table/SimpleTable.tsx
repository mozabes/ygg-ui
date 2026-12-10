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
    /** The header row: a tinted `band` (default), or plain labels over a heavy `rule` (a printed table). */
    header?: 'band' | 'rule';
    /** Where cell content sits in a tall row. Default `top`; `middle` suits rows with logos or avatars. */
    verticalAlign?: 'top' | 'middle';
    /** Set the body in the mono font with tabular figures, for tables of numbers (box scores, standings). */
    mono?: boolean;
  }
>;

/**
 * A styled native `<table>` for documentation-style data: you write the `<thead>`, `<tbody>`, `<tr>`,
 * `<th>` and `<td>` yourself, so cells can hold anything. It scrolls sideways inside its frame when
 * too wide. For sorting, selection or rows driven by data, use `Table`. Right-align a numeric
 * column with `data-align="end"` on its cells. `className` goes on the `<table>`. Optional tokens for the
 * header labels: `--ygg-table-header-text-transform`, `--ygg-table-header-letter-spacing`.
 */
export function SimpleTable({ density = 'normal', striped = false, bordered = true, caption, header = 'band', verticalAlign = 'top', mono = false, className, children, ...rest }: SimpleTableProps) {
  return (
    <div className={cx(styles.frame, bordered && styles.bordered)}>
      <table {...rest} className={cx(styles.table, styles[density], striped && styles.striped, header === 'rule' && styles.headerRule, verticalAlign === 'middle' && styles.middle, mono && styles.mono, className)}>
        {caption && <caption className={styles.caption}>{caption}</caption>}
        {children}
      </table>
    </div>
  );
}
