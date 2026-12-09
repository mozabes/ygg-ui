import { Fragment, isValidElement, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { Avatar } from '../avatar/Avatar';
import { ChevronDownIcon, ChevronRightIcon } from '../icon/Icon';
import { VisuallyHidden } from '../visually-hidden/VisuallyHidden';
import { useControllableState } from '../../hooks/useControllableState';
import styles from './Table.module.css';

type Key = string | number;
export type SortDir = 'asc' | 'desc';

export interface TableColumn<T extends object = Record<string, unknown>> {
  key: string;
  label: ReactNode;
  sortable?: boolean;
  width?: string;
  align?: 'start' | 'center' | 'end';
  /** Cell content. Default: `row[key]`. */
  render?: (row: T, rowIndex: number) => ReactNode;
  /** Value used for built-in sorting. Default: `row[key]`. */
  sortValue?: (row: T) => string | number | Date | null | undefined;
}

export type TableProps<T extends object = Record<string, unknown>> = Omit<PropsOf<'div'>, 'onSelect'> & {
  columns: TableColumn<T>[];
  rows: T[];
  /** Field that uniquely identifies a row. Default: the row index. */
  rowKey?: keyof T;
  selectable?: boolean;
  selectedKeys?: Set<Key>;
  onSelectionChange?: (keys: Set<Key>) => void;
  /**
   * Sorting. Pass `onSort` to sort yourself (server-side, say); leave it off and `sortKey`/`sortDir` are only the initial sort, and the table sorts
   * `rows` itself using each column's `sortValue`.
   */
  sortKey?: string;
  sortDir?: SortDir;
  onSort?: (key: string, dir: SortDir) => void;
  onRowClick?: (row: T, index: number) => void;
  /**
   * Makes rows open: what this returns goes in a full-width row beneath. Clicking the row toggles it,
   * unless `onRowClick` is set (then only the chevron does). Give `rowKey`, so the same row stays
   * open when `rows` changes.
   */
  renderExpanded?: (row: T, index: number) => ReactNode;
  /** Which rows are open, by key. */
  expandedKeys?: Set<Key>;
  defaultExpandedKeys?: Set<Key>;
  onExpandedChange?: (keys: Set<Key>) => void;
  /** The frame and panel background. Turn off to set the table straight on the page. */
  bordered?: boolean;
  emptyMessage?: ReactNode;
  density?: 'compact' | 'normal' | 'relaxed';
  striped?: boolean;
  /** Keep the header visible while the table scrolls (set a height or max-height). */
  stickyHeader?: boolean;
  caption?: ReactNode;
};

function compare(a: unknown, b: unknown) {
  if (a == null) return b == null ? 0 : 1;
  if (b == null) return -1;
  if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime();
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: 'base' });
}

/** Data table from `columns` and `rows`, with sorting, row selection and an empty message. */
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
  renderExpanded,
  expandedKeys,
  defaultExpandedKeys,
  onExpandedChange,
  bordered = true,
  emptyMessage = 'No data to display',
  density = 'normal',
  striped = false,
  stickyHeader = false,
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

  const keyOf = (row: T, i: number): Key => (rowKey ? (row[rowKey] as Key) : i);

  const shown = useMemo(() => {
    if (onSort || !sort.key) return rows;
    const col = columns.find((c) => c.key === sort.key);
    if (!col) return rows;
    const get = col.sortValue ?? ((r: T) => (r as Record<string, unknown>)[col.key]);
    const sorted = [...rows].sort((a, b) => compare(get(a), get(b)));
    return sort.dir === 'desc' ? sorted.reverse() : sorted;
  }, [rows, columns, sort.key, sort.dir, onSort]);

  const keys = shown.map(keyOf);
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
  };

  const toggleRow = (k: Key) => {
    const next = new Set(selected);
    if (next.has(k)) next.delete(k);
    else next.add(k);
    setSelected(next);
  };

  return (
    <div {...rest} className={cx(styles.wrap, !bordered && styles.plain, stickyHeader && styles.sticky, className)}>
      <table className={cx(styles.table, styles[density], striped && styles.striped)}>
        {caption && <caption className={styles.caption}>{caption}</caption>}
        <thead>
          <tr>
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
                  onChange={() => setSelected(all ? new Set() : new Set(keys))}
                  aria-label="Select all rows"
                />
              </th>
            )}
            {columns.map((col) => {
              const active = sort.key === col.key;
              return (
                <th
                  key={col.key}
                  scope="col"
                  style={col.width ? { width: col.width } : undefined}
                  className={cx(styles.th, col.align && styles[col.align], active && styles.activeSort)}
                  aria-sort={active ? (sort.dir === 'asc' ? 'ascending' : 'descending') : undefined}
                >
                  {col.sortable ? (
                    <button type="button" className={styles.sortButton} onClick={() => toggleSort(col)}>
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
              <td colSpan={span} className={styles.empty}>
                {emptyMessage}
              </td>
            </tr>
          ) : (
            shown.map((row, i) => {
              const k = keyOf(row, i);
              const isSel = selected.has(k);
              const isOpen = !!renderExpanded && expanded.has(k);
              const press = onRowClick ? () => onRowClick(row, i) : renderExpanded ? () => toggleExpanded(k) : undefined;
              return (
                <Fragment key={k}>
                <tr
                  className={cx(styles.tr, i % 2 === 1 && styles.even, isSel && styles.selected, press && styles.clickable)}
                  aria-selected={selectable ? isSel : undefined}
                  onClick={press}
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
                  {columns.map((col) => (
                    <td key={col.key} className={cx(styles.td, col.align && styles[col.align])}>
                      {col.render ? col.render(row, i) : ((row as Record<string, unknown>)[col.key] as ReactNode)}
                    </td>
                  ))}
                </tr>
                {isOpen && (
                  <tr>
                    <td colSpan={span} id={`${detailId}-${k}`} className={styles.detail}>
                      {renderExpanded(row, i)}
                    </td>
                  </tr>
                )}
                </Fragment>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}

// ── Cells ─────────────────────────────────────────────────────────

const empty = <span className={styles.muted}>—</span>;

export interface DateCellProps {
  value: Date | string | null | undefined;
  format?: 'date' | 'datetime' | 'time';
  /** Add "3h ago" style text under the date (within the last week). */
  relative?: boolean;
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
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return empty;
  const rel = relative ? relativeTime(d, locale) : '';
  return (
    <time dateTime={d.toISOString()} className={styles.stack}>
      <span>{new Intl.DateTimeFormat(locale, FORMATS[format]).format(d)}</span>
      {rel && <span className={styles.sub}>{rel}</span>}
    </time>
  );
}

export interface EditableCellProps {
  value: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  type?: 'text' | 'number' | 'email' | 'url';
}

/** Click (or Enter) to edit; Enter or blur saves, Escape cancels. */
export function EditableCell({ value, onChange, placeholder = 'Click to edit', disabled = false, type = 'text' }: EditableCellProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => setDraft(value), [value]);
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
  variant?: StatusVariant;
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
  value: number | null | undefined;
  format?: Intl.NumberFormatOptions;
  suffix?: string;
  subtext?: ReactNode;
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
  name: string;
  email?: string;
  avatarUrl?: string;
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
export function ActionsCell({ actions }: { actions: TableAction[] }) {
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
