import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { ChevronLeftIcon, ChevronRightIcon } from '../../internal/icons';
import { useControllableState } from '../../hooks/useControllableState';
import styles from './Pagination.module.css';

export type PaginationProps = PropsOf<
  'nav',
  {
    /** Current page, 1-based (controlled). */
    page?: number;
    /** Page at the start, uncontrolled. */
    defaultPage?: number;
    /** Total item count. */
    total: number;
    /** Items on each page. */
    pageSize?: number;
    /** Pages shown either side of the current one. */
    siblingCount?: number;
    /** Fires with the page asked for, 1-based. */
    onChange?: (page: number) => void;
    size?: 'small' | 'medium';
  }
>;

type Item = number | 'gap-start' | 'gap-end';

function range(page: number, pages: number, siblings: number): Item[] {
  if (pages <= 1) return [1];
  const start = Math.max(2, page - siblings);
  const end = Math.min(pages - 1, page + siblings);
  const out: Item[] = [1];
  if (start > 2) out.push('gap-start');
  for (let i = start; i <= end; i++) out.push(i);
  if (end < pages - 1) out.push('gap-end');
  out.push(pages);
  return out;
}

/** Page-number controls for a long list. */
export function Pagination({
  page,
  defaultPage = 1,
  total,
  pageSize = 10,
  siblingCount = 1,
  onChange,
  size = 'medium',
  className,
  ...rest
}: PaginationProps) {
  const [current, setCurrent] = useControllableState({ value: page, defaultValue: defaultPage, onChange });
  const pages = Math.ceil(total / pageSize);
  if (pages <= 0) return null;
  const go = (p: number) => p >= 1 && p <= pages && setCurrent(p);

  return (
    <nav aria-label="Pagination" data-slot="pagination" {...rest} className={cx(styles.pagination, styles[size], className)}>
      <button type="button" className={styles.button} disabled={current <= 1} aria-label="Previous page" onClick={() => go(current - 1)}>
        <ChevronLeftIcon />
      </button>
      {range(current, pages, siblingCount).map((item) =>
        typeof item === 'number' ? (
          <button
            key={item}
            type="button"
            className={cx(styles.button, item === current && styles.active)}
            aria-label={`Page ${item}`}
            aria-current={item === current ? 'page' : undefined}
            onClick={() => go(item)}
          >
            {item}
          </button>
        ) : (
          <span key={item} className={styles.gap} aria-hidden="true">
            …
          </span>
        ),
      )}
      <button type="button" className={styles.button} disabled={current >= pages} aria-label="Next page" onClick={() => go(current + 1)}>
        <ChevronRightIcon />
      </button>
    </nav>
  );
}
