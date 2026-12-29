import type { MouseEvent } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { useScrolls } from '../../internal/useScrolls';
import styles from './SimpleTable.module.css';

export type SimpleTableProps = PropsOf<
  'table',
  {
    /** Row height. */
    density?: 'compact' | 'normal' | 'relaxed';
    /** Shade every other row. */
    striped?: boolean;
    /** Frame the whole table with a border. */
    bordered?: boolean;
    /** Title of the table, read out with it. */
    caption?: React.ReactNode;
    /** The header row: a tinted `band` (default), or plain labels over a heavy `rule` (a printed table). */
    header?: 'band' | 'rule';
    /** Where cell content sits in a tall row. Default `top`; `middle` suits rows with logos or avatars. */
    verticalAlign?: 'top' | 'middle';
    /** Set the body in the mono font with tabular figures, for tables of numbers (box scores, standings). Cells don't wrap; the table scrolls sideways when it's too wide. */
    mono?: boolean;
    /** Keep the first column in place while the rest scrolls sideways: the name column of a wide table on a phone. */
    stickyColumn?: boolean;
  }
>;

/**
 * A styled native `<table>` for documentation-style data: you write the `<thead>`, `<tbody>`, `<tr>`,
 * `<th>` and `<td>` yourself, so cells can hold anything. It scrolls sideways inside its frame when
 * too wide. For sorting, selection or rows driven by data, use `Table`. Right-align a numeric
 * column with `data-align="end"` on its cells. `className` goes on the `<table>`. Optional tokens for the
 * header labels: `--ygg-table-header-text-transform`, `--ygg-table-header-letter-spacing`.
 *
 * Row markers, as attributes on a `<tr>`: `data-highlight` tints it (the reader's own team or account),
 * `data-muted` fades it (didn't play, inactive), and `data-break="strong"` or `"dashed"` draws a rule under
 * it to close a group (a playoff line, starters then bench). Rows in `<tfoot>` read as totals: bold, over a
 * heavy rule. To make a whole row a link, put a `Link` with `data-row-link` in one of its cells: a click
 * anywhere in the row follows it (modifier keys too) and the row hovers, while the link stays the one
 * thing focus lands on.
 */
export function SimpleTable({ density = 'normal', striped = false, bordered = true, caption, header = 'band', verticalAlign = 'top', mono = false, stickyColumn = false, className, children, onClick, ...rest }: SimpleTableProps) {
  const [frameRef, scrolls] = useScrolls<HTMLDivElement>();
  // A click anywhere in a row with a row link follows the link, keeping modifier keys (new tab etc.).
  const followRowLink = (e: MouseEvent<HTMLTableElement>) => {
    onClick?.(e);
    if (e.defaultPrevented) return;
    const target = e.target as HTMLElement;
    if (target.closest('a, button, input, select, textarea, label, [role="button"]')) return;
    const link = target.closest('tr')?.querySelector<HTMLElement>('[data-row-link]');
    if (!link || window.getSelection()?.toString()) return;
    link.dispatchEvent(new globalThis.MouseEvent('click', { bubbles: true, cancelable: true, view: window, button: e.button, ctrlKey: e.ctrlKey, metaKey: e.metaKey, shiftKey: e.shiftKey, altKey: e.altKey }));
  };
  return (
    <div ref={frameRef} tabIndex={scrolls ? 0 : undefined} className={cx(styles.frame, bordered && styles.bordered)}>
      <table data-slot="simple-table" {...rest} onClick={followRowLink} className={cx(styles.table, styles[density], striped && styles.striped, header === 'rule' && styles.headerRule, verticalAlign === 'middle' && styles.middle, mono && styles.mono, stickyColumn && styles.sticky, className)}>
        {caption && <caption className={styles.caption}>{caption}</caption>}
        {children}
      </table>
    </div>
  );
}
