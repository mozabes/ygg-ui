import { Fragment, isValidElement, useEffect, useId, useMemo, useRef, useState, type HTMLAttributes, type KeyboardEvent, type ReactNode } from 'react';
import { useChanged } from '../../internal/useChanged';
import { compose } from '../../internal/compose';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { slot } from '../../internal/slot';
import { duplicates, warn } from '../../internal/warn';
import { Avatar } from '../avatar/Avatar';
import { fromISO } from '../calendar/dates';
import { ChevronDownIcon, ChevronRightIcon } from '../icon/Icon';
import { Pagination } from '../pagination/Pagination';
import { VisuallyHidden } from '../visually-hidden/VisuallyHidden';
import { useControllableState } from '../../hooks/useControllableState';
import touch from '../../internal/touch.module.css';
import styles from './Table.module.css';

type Key = string | number;
export type SortDir = 'asc' | 'desc';

export interface TableColumn<T extends object = Record<string, unknown>> {
  /** The field shown, and the column's name in `sortKey`. Unique. */
  key: string;
  /** Header content. */
  label: ReactNode;
  /** Make the header a sort button. */
  sortable?: boolean;
  /** Any CSS width. */
  width?: string;
  /** Text alignment; `end` for numbers. */
  align?: 'start' | 'center' | 'end';
  /** Class for every cell in the column, header and footer included. */
  className?: string;
  /** Cell under the last row, e.g. a total. Any column having one adds the footer row. */
  footer?: ReactNode;
  /** Cell content. Default: `row[key]`. */
  render?: (row: T, rowIndex: number) => ReactNode;
  /** Value used for built-in sorting. Default: `row[key]`. */
  sortValue?: (row: T) => string | number | Date | null | undefined;
}

export type TableProps<T extends object = Record<string, unknown>> = Omit<PropsOf<'div'>, 'onSelect'> & {
  /** One entry per column, in order. */
  columns: TableColumn<T>[];
  /** The data, one object per row. */
  rows: T[];
  /**
   * Field that uniquely identifies a row. Default: its index in `rows`, which is only safe while
   * `rows` never changes order. Give it for anything selectable or expandable.
   */
  rowKey?: keyof T;
  /** Add a checkbox to each row. */
  selectable?: boolean;
  /** Keys of the checked rows (controlled). */
  selectedKeys?: Set<Key>;
  /** Fires with every checked key. With `pageSize`, that includes rows on other pages. */
  onSelectionChange?: (keys: Set<Key>) => void;
  /**
   * Sorting. Pass `onSort` to sort yourself (server-side, say); leave it off and `sortKey`/`sortDir` are only the initial sort, and the table sorts
   * `rows` itself using each column's `sortValue`. Empty values go last either way.
   */
  sortKey?: string;
  /** Direction that goes with `sortKey`. */
  sortDir?: SortDir;
  /** Sort `rows` yourself: fires when a header is clicked. */
  onSort?: (key: string, dir: SortDir) => void;
  /** Makes rows clickable, and focusable: Enter or Space does the same. */
  onRowClick?: (row: T, index: number) => void;
  /** Native props for a row's `<tr>`: `className`, `style`, `data-*`. */
  rowProps?: (row: T, index: number) => HTMLAttributes<HTMLTableRowElement> & { [data: `data-${string}`]: unknown };
  /** Rows per page. Adds page controls under the table when there is more than one page. */
  pageSize?: number;
  /** Current page, 1-based (controlled). */
  page?: number;
  /** Starting page when uncontrolled. */
  defaultPage?: number;
  /** Fires when the page changes. */
  onPageChange?: (page: number) => void;
  /** Total rows on the server. Give it when `rows` holds only the current page, so the table doesn't slice it again. */
  rowCount?: number;
  /**
   * Makes rows open: what this returns goes in a full-width row beneath. Clicking the row toggles it,
   * unless `onRowClick` is set (then only the chevron does). Give `rowKey`, so the same row stays
   * open when `rows` changes.
   */
  renderExpanded?: (row: T, index: number) => ReactNode;
  /** Which rows are open, by key. */
  expandedKeys?: Set<Key>;
  /** Rows open at first, when uncontrolled. */
  defaultExpandedKeys?: Set<Key>;
  /** Fires with every open key. */
  onExpandedChange?: (keys: Set<Key>) => void;
  /** The frame and panel background. Turn off to set the table straight on the page. */
  bordered?: boolean;
  /** Shown in place of rows when there are none. */
  emptyMessage?: ReactNode;
  /** Row height. */
  density?: 'compact' | 'normal' | 'relaxed';
  /** Tint every other row. */
  striped?: boolean;
  /** Keep the header visible while the table scrolls (set a height or max-height). */
  stickyHeader?: boolean;
  /** Keep the first column in place while the rest scrolls sideways: the name column of a wide table on a phone. */
  stickyColumn?: boolean;
  /** Visible title above the header, which also names the table. */
  caption?: ReactNode;
};

/** Empty values sort last in both directions, so `dir` applies to the rest only. */
function compare(a: unknown, b: unknown, dir: SortDir) {
  if (a == null || b == null) return a == null ? (b == null ? 0 : 1) : -1;
  return dir === 'desc' ? -order(a, b) : order(a, b);
}

function order(a: unknown, b: unknown) {
  if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime();
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: 'base' });
}

/**
 * Data table from `columns` and `rows`, with sorting, row selection, pages and an empty message.
 *
 * Parts (`data-slot`): `table` (the wrapper), `table-scroll`, `table-header`, `table-row`, `table-cell`,
 * `table-detail`, `table-empty`, `table-footer`, `table-pagination`.
 */
export function Table<T extends object>({
  columns,
  rows,
  rowKey,
  selectable = false,
  selectedKeys,
  onSelectionChange,
  sortKey,
  sortDir,
  onSort,
  onRowClick,
  rowProps,
  pageSize,
  page,
  defaultPage = 1,
  onPageChange,
  rowCount,
  renderExpanded,
  expandedKeys,
  defaultExpandedKeys,
  onExpandedChange,
  bordered = true,
  emptyMessage = 'No data to display',
  density = 'normal',
  striped = false,
  stickyHeader = false,
  stickyColumn = false,
  caption,
  className,
  ...rest
}: TableProps<T>) {
  const [ownSelected, setOwnSelected] = useState<Set<Key>>(new Set());
  const selected = selectedKeys ?? ownSelected;
  const setSelected = (next: Set<Key>) => {
    if (!selectedKeys) setOwnSelected(next);
    onSelectionChange?.(next);
  };
  const [ownSort, setOwnSort] = useState<{ key?: string; dir: SortDir }>({ key: sortKey, dir: sortDir ?? 'asc' });
  const sort = onSort ? { key: sortKey, dir: sortDir ?? 'asc' } : ownSort;

  const [expanded, setExpanded] = useControllableState<Set<Key>>({
    value: expandedKeys,
    defaultValue: defaultExpandedKeys ?? new Set(),
    onChange: onExpandedChange,
  });
  const toggleExpanded = (k: Key) => {
    const next = new Set(expanded);
    if (next.has(k)) next.delete(k);
    else next.add(k);
    setExpanded(next);
  };
  const detailId = useId();
  const span = columns.length + (selectable ? 1 : 0) + (renderExpanded ? 1 : 0);

  // Keyed before sorting: without `rowKey` the key is the place in `rows`, not on screen, so a
  // checked or open row stays that row when the order changes.
  const sorted = useMemo(() => {
    const entries = rows.map((row, i) => ({ row, k: rowKey ? (row[rowKey] as Key) : i }));
    if (onSort || !sort.key) return entries;
    const col = columns.find((c) => c.key === sort.key);
    if (!col) return entries;
    const get = col.sortValue ?? ((r: T) => (r as Record<string, unknown>)[col.key]);
    return entries.sort((a, b) => compare(get(a.row), get(b.row), sort.dir));
  }, [rows, rowKey, columns, sort.key, sort.dir, onSort]);

  const [ownPage, setPage] = useControllableState({ value: page, defaultValue: defaultPage, onChange: onPageChange });
  const total = rowCount ?? rows.length;
  // Rows can go away under the current page.
  const current = pageSize ? Math.min(Math.max(1, ownPage), Math.max(1, Math.ceil(total / pageSize))) : 1;
  const offset = pageSize ? (current - 1) * pageSize : 0;
  const shown = pageSize && rowCount === undefined ? sorted.slice(offset, offset + pageSize) : sorted;

  if ((selectable || renderExpanded) && !rowKey) {
    warn('Table', `\`${selectable ? 'selectable' : 'renderExpanded'}\` without \`rowKey\` tracks rows by position, so the wrong rows are ${selectable ? 'checked' : 'open'} once \`rows\` changes order. Pass the field that identifies a row, e.g. rowKey="id".`);
  }
  if (rowKey) {
    const ids = sorted.map((e) => e.k);
    if (ids.some((k) => k == null)) warn('Table', `rowKey="${String(rowKey)}" is missing on some rows. Use a field every row has.`);
    else {
      const twice = duplicates(ids);
      if (twice.length) warn('Table', `rowKey="${String(rowKey)}" is not unique: ${JSON.stringify(twice[0])} appears more than once, so those rows select and expand together.`);
    }
  }
  if (sortKey && !columns.some((c) => c.key === sortKey)) {
    warn('Table', `sortKey="${sortKey}" matches no column, so nothing is sorted. Columns: ${columns.map((c) => c.key).join(', ')}.`);
  }
  const twins = duplicates(columns.map((c) => c.key));
  if (twins.length) warn('Table', `two columns have the key "${twins[0]}". Make each \`key\` unique and use \`render\` for the content.`);

  const keys = shown.map((e) => e.k);
  const all = keys.length > 0 && keys.every((k) => selected.has(k));
  const some = !all && keys.some((k) => selected.has(k));
  const headCheck = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (headCheck.current) headCheck.current.indeterminate = some;
  }, [some]);

  const toggleSort = (col: TableColumn<T>) => {
    if (!col.sortable) return;
    const dir: SortDir = sort.key === col.key && sort.dir === 'asc' ? 'desc' : 'asc';
    if (onSort) onSort(col.key, dir);
    else setOwnSort({ key: col.key, dir });
    if (pageSize) setPage(1);
  };

  const toggleRow = (k: Key) => {
    const next = new Set(selected);
    if (next.has(k)) next.delete(k);
    else next.add(k);
    setSelected(next);
  };

  const toggleAll = () => {
    // With pages, "all" is this page; what's checked on the others stays.
    const next = new Set(pageSize ? selected : []);
    for (const k of keys) {
      if (all) next.delete(k);
      else next.add(k);
    }
    setSelected(next);
  };
  const hasFooter = columns.some((c) => c.footer !== undefined);
  const paged = !!pageSize && total > pageSize;

  const table = (
      <table className={cx(styles.table, styles[density], striped && styles.striped)}>
        {caption && <caption className={styles.caption}>{caption}</caption>}
        <thead>
          <tr data-slot={slot('table', 'header')}>
            {renderExpanded && (
              <th scope="col" className={cx(styles.th, styles.expandCell)}>
                <VisuallyHidden>Details</VisuallyHidden>
              </th>
            )}
            {selectable && (
              <th scope="col" className={styles.checkCell}>
                <input
                  ref={headCheck}
                  type="checkbox"
                  className={styles.check}
                  checked={all}
                  onChange={toggleAll}
                  aria-label={paged ? 'Select all rows on this page' : 'Select all rows'}
                />
              </th>
            )}
            {columns.map((col, c) => {
              const active = sort.key === col.key;
              return (
                <th
                  key={col.key}
                  scope="col"
                  style={col.width ? { width: col.width } : undefined}
                  className={cx(styles.th, col.align && styles[col.align], active && styles.activeSort, c === 0 && stickyColumn && styles.pinned, col.className)}
                  aria-sort={active ? (sort.dir === 'asc' ? 'ascending' : 'descending') : undefined}
                >
                  {col.sortable ? (
                    <button type="button" className={cx(styles.sortButton, touch.target)} onClick={() => toggleSort(col)}>
                      {col.label}
                      <svg viewBox="0 0 24 24" className={styles.sortIcon} aria-hidden="true">
                        {(!active || sort.dir === 'asc') && <path d="M7 9l5-5 5 5" />}
                        {(!active || sort.dir === 'desc') && <path d="M7 15l5 5 5-5" />}
                      </svg>
                    </button>
                  ) : (
                    col.label
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {shown.length === 0 ? (
            <tr>
              <td data-slot={slot('table', 'empty')} colSpan={span} className={styles.empty}>
                {emptyMessage}
              </td>
            </tr>
          ) : (
            shown.map(({ row, k }, at) => {
              const i = offset + at;
              const own = rowProps?.(row, i);
              const isSel = selected.has(k);
              const isOpen = !!renderExpanded && expanded.has(k);
              const press = onRowClick ? () => onRowClick(row, i) : renderExpanded ? () => toggleExpanded(k) : undefined;
              return (
                <Fragment key={k}>
                <tr
                  data-slot={slot('table', 'row')}
                  aria-selected={selectable ? isSel : undefined}
                  // A row that only expands has its chevron button for the keyboard.
                  tabIndex={onRowClick ? 0 : undefined}
                  {...own}
                  className={cx(styles.tr, at % 2 === 1 && styles.even, isSel && styles.selected, press && styles.clickable, own?.className)}
                  onClick={compose(own?.onClick, press)}
                  onKeyDown={compose(own?.onKeyDown, (e) => {
                    // Only on the row itself, not on a button or input in one of its cells.
                    if (!onRowClick || e.target !== e.currentTarget || (e.key !== 'Enter' && e.key !== ' ')) return;
                    e.preventDefault();
                    onRowClick(row, i);
                  })}
                >
                  {renderExpanded && (
                    <td className={cx(styles.td, styles.expandCell)}>
                      <button
                        type="button"
                        className={styles.action}
                        aria-expanded={isOpen}
                        aria-controls={isOpen ? `${detailId}-${k}` : undefined}
                        aria-label={`Details for row ${i + 1}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleExpanded(k);
                        }}
                      >
                        {isOpen ? <ChevronDownIcon /> : <ChevronRightIcon />}
                      </button>
                    </td>
                  )}
                  {selectable && (
                    <td className={styles.checkCell} onClick={(e) => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        className={styles.check}
                        checked={isSel}
                        onChange={() => toggleRow(k)}
                        aria-label={`Select row ${i + 1}`}
                      />
                    </td>
                  )}
                  {columns.map((col, c) => (
                    <td key={col.key} data-slot={slot('table', 'cell')} className={cx(styles.td, col.align && styles[col.align], c === 0 && stickyColumn && styles.pinned, col.className)}>
                      {col.render ? col.render(row, i) : ((row as Record<string, unknown>)[col.key] as ReactNode)}
                    </td>
                  ))}
                </tr>
                {isOpen && (
                  <tr>
                    <td data-slot={slot('table', 'detail')} colSpan={span} id={`${detailId}-${k}`} className={styles.detail}>
                      {renderExpanded(row, i)}
                    </td>
                  </tr>
                )}
                </Fragment>
              );
            })
          )}
        </tbody>
        {hasFooter && (
          <tfoot>
            <tr data-slot={slot('table', 'footer')}>
              {span > columns.length && <td colSpan={span - columns.length} className={styles.foot} />}
              {columns.map((col, c) => (
                <td key={col.key} className={cx(styles.td, styles.foot, col.align && styles[col.align], c === 0 && stickyColumn && styles.pinned, col.className)}>
                  {col.footer}
                </td>
              ))}
            </tr>
          </tfoot>
        )}
      </table>
  );

  return (
    <div {...rest} data-slot="table" className={cx(styles.wrap, paged && styles.paged, !bordered && styles.plain, stickyHeader && styles.sticky, className)}>
      {paged ? <div data-slot={slot('table', 'scroll')} className={styles.scroll}>{table}</div> : table}
      {paged && (
        <div data-slot={slot('table', 'pagination')} className={styles.pages}>
          <span className={styles.count} aria-live="polite">
            {offset + 1}–{Math.min(offset + pageSize, total)} of {total}
          </span>
          <Pagination size="small" total={total} pageSize={pageSize} page={current} onChange={setPage} />
        </div>
      )}
    </div>
  );
}

// ── Cells ─────────────────────────────────────────────────────────

const empty = <span className={styles.muted}>—</span>;

export interface DateCellProps {
  /** A `Date`, a timestamp or a date string. */
  value: Date | string | null | undefined;
  /** Intl options for the date. */
  format?: 'date' | 'datetime' | 'time';
  /** Add "3h ago" style text under the date (within the last week). */
  relative?: boolean;
  /** Language tag. Default: the browser's. */
  locale?: string;
}

const FORMATS: Record<NonNullable<DateCellProps['format']>, Intl.DateTimeFormatOptions> = {
  date: { dateStyle: 'medium' },
  datetime: { dateStyle: 'medium', timeStyle: 'short' },
  time: { timeStyle: 'short' },
};

function relativeTime(d: Date, locale?: string) {
  const s = (d.getTime() - Date.now()) / 1000;
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
  const abs = Math.abs(s);
  if (abs < 60) return rtf.format(Math.round(s), 'second');
  if (abs < 3600) return rtf.format(Math.round(s / 60), 'minute');
  if (abs < 86400) return rtf.format(Math.round(s / 3600), 'hour');
  if (abs < 604800) return rtf.format(Math.round(s / 86400), 'day');
  return '';
}

/** Table cell showing a date or time, optionally with "3h ago" beneath. */
export function DateCell({ value, format = 'date', relative = false, locale }: DateCellProps) {
  if (value == null) return empty;
  // A plain `YYYY-MM-DD` is that day for every reader; `new Date()` would read it as UTC midnight.
  const day = typeof value === 'string' ? fromISO(value) : null;
  const d = value instanceof Date ? value : (day ?? new Date(value));
  if (Number.isNaN(d.getTime())) return empty;
  const rel = relative ? relativeTime(d, locale) : '';
  return (
    <time dateTime={day ? String(value) : d.toISOString()} className={styles.stack}>
      <span>{new Intl.DateTimeFormat(locale, FORMATS[format]).format(d)}</span>
      {rel && <span className={styles.sub}>{rel}</span>}
    </time>
  );
}

export interface EditableCellProps {
  /** The text shown, and edited. */
  value: string;
  /** Fires with the new text when the edit is kept. */
  onChange?: (value: string) => void;
  /** Shown while it is empty. */
  placeholder?: string;
  disabled?: boolean;
  /** Kind of input while editing. */
  type?: 'text' | 'number' | 'email' | 'url';
}

/** Click (or Enter) to edit; Enter or blur saves, Escape cancels. */
export function EditableCell({ value, onChange, placeholder = 'Click to edit', disabled = false, type = 'text' }: EditableCellProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const input = useRef<HTMLInputElement>(null);
  const changed = useChanged(value);
  if (changed) setDraft(value);
  useEffect(() => {
    if (editing) input.current?.select();
  }, [editing]);

  if (disabled) return <span className={styles.muted}>{value || placeholder}</span>;
  if (editing) {
    const done = (save: boolean) => {
      setEditing(false);
      if (save && draft !== value) onChange?.(draft);
      else setDraft(value);
    };
    return (
      <input
        ref={input}
        type={type}
        className={styles.editInput}
        value={draft}
        placeholder={placeholder}
        onChange={(e) => setDraft(e.target.value)}
        // Placing the caret is not a click on the row.
        onClick={(e) => e.stopPropagation()}
        onBlur={() => done(true)}
        onKeyDown={(e: KeyboardEvent) => {
          if (e.key === 'Enter') done(true);
          if (e.key === 'Escape') done(false);
        }}
      />
    );
  }
  return (
    <div
      role="button"
      tabIndex={0}
      className={styles.editable}
      aria-label={`Edit: ${value || placeholder}`}
      onClick={(e) => {
        e.stopPropagation();
        setEditing(true);
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          setEditing(true);
        }
      }}
    >
      {value || <span className={styles.muted}>{placeholder}</span>}
    </div>
  );
}

export type StatusVariant = 'success' | 'warning' | 'danger' | 'neutral' | 'primary';

export interface StatusCellProps {
  label: ReactNode;
  /** Colour, by meaning. */
  variant?: StatusVariant;
  /** A coloured dot before the text. */
  dot?: boolean;
}

/** Table cell showing a coloured status badge. */
export function StatusCell({ label, variant = 'neutral', dot = true }: StatusCellProps) {
  return (
    <span className={cx(styles.status, styles[`status-${variant}`])}>
      {dot && <span className={styles.dot} />}
      {label}
    </span>
  );
}

export interface NumberCellProps {
  /** The number. */
  value: number | null | undefined;
  /** Intl options, e.g. `{ style: "currency", currency: "USD" }`. */
  format?: Intl.NumberFormatOptions;
  /** After the number, e.g. a unit. */
  suffix?: string;
  /** Smaller second line. */
  subtext?: ReactNode;
  /** Language tag. Default: the browser's. */
  locale?: string;
}

/** Table cell showing a formatted number, with optional suffix and subtext. */
export function NumberCell({ value, format, suffix, subtext, locale }: NumberCellProps) {
  if (value == null) return empty;
  return (
    <span className={cx(styles.stack, styles.number)}>
      <span>
        {new Intl.NumberFormat(locale, format).format(value)}
        {suffix && ` ${suffix}`}
      </span>
      {subtext && <span className={styles.sub}>{subtext}</span>}
    </span>
  );
}

export interface UserCellProps {
  /** Shown in the first line. */
  name: string;
  /** Smaller second line. */
  email?: string;
  /** Photo address. */
  avatarUrl?: string;
  /** Shown when there is no photo. Default: from the name. */
  initials?: string;
}

/** Table cell showing an avatar with a name and email. */
export function UserCell({ name, email, avatarUrl, initials }: UserCellProps) {
  return (
    <div className={styles.user}>
      <Avatar size="small" image={avatarUrl} initials={initials} label={name} />
      <span className={styles.stack}>
        <span className={styles.userName}>{name}</span>
        {email && <span className={styles.sub}>{email}</span>}
      </span>
    </div>
  );
}

export interface TableAction {
  label: string;
  /** An icon element (`<TrashIcon />`), or SVG children (paths) for a 24×24 stroke icon. */
  icon: ReactNode;
  onClick: () => void;
  variant?: 'default' | 'danger';
  disabled?: boolean;
}

/** True for `<TrashIcon />` and friends, which draw their own `<svg>`. */
const isComponent = (icon: ReactNode) => isValidElement(icon) && typeof icon.type !== 'string' && icon.type !== Fragment;

/** Table cell holding a row of icon buttons (edit, delete). Clicks do not reach the row. */
export function ActionsCell({
  actions,
}: {
  /** What can be done with the row, as icon buttons. */
  actions: TableAction[];
}) {
  return (
    <div className={styles.actions}>
      {actions.map((a) => (
        <button
          key={a.label}
          type="button"
          className={cx(styles.action, a.variant === 'danger' && styles.actionDanger)}
          onClick={(e) => {
            e.stopPropagation();
            a.onClick();
          }}
          disabled={a.disabled}
          aria-label={a.label}
          title={a.label}
        >
          {isComponent(a.icon) ? (
            a.icon
          ) : (
            <svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              {a.icon}
            </svg>
          )}
        </button>
      ))}
    </div>
  );
}
