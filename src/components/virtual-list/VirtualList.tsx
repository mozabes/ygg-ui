import { useMemo, useState, type ReactNode } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { mergeRefs } from '../../internal/refs';
import { duplicates, warn } from '../../internal/warn';
import styles from './VirtualList.module.css';

export type VirtualListProps<T> = Omit<PropsOf<'div'>, 'children'> & {
  /** Every item; only the ones in view are rendered. */
  items: T[];
  /** Height of every row, px. Rows are cut to it. */
  itemHeight: number;
  /** Height of the scrolling box. */
  height: number | string;
  /** Extra rows rendered above and below the view. */
  overscan?: number;
  /** A row's content. */
  renderItem: (item: T, index: number) => ReactNode;
  /** Stable key per item. Default: index. */
  getKey?: (item: T, index: number) => string | number;
};

/** Fixed-row-height windowed list: renders only the visible rows plus `overscan`. */
export function VirtualList<T>({ items, itemHeight, height, overscan = 3, renderItem, getKey, className, style, onScroll, ref, ...rest }: VirtualListProps<T>) {
  const [scrollTop, setScrollTop] = useState(0);
  const [viewport, setViewport] = useState(typeof height === 'number' ? height : 600);
  const start = Math.max(0, Math.floor(scrollTop / itemHeight) - overscan);
  const end = Math.min(items.length, start + Math.ceil(viewport / itemHeight) + overscan * 2);
  const visible = useMemo(() => items.slice(start, end).map((item, i) => ({ item, index: start + i })), [items, start, end]);

  if (getKey) {
    const twice = duplicates(visible.map(({ item, index }) => getKey(item, index)));
    if (twice.length) warn('VirtualList', `getKey returned ${JSON.stringify(twice[0])} for more than one item, so rows will swap state while scrolling. Return a unique key.`);
  }

  return (
    <div
      tabIndex={0}
      role="group"
      data-slot="virtual-list"
      {...rest}
      ref={mergeRefs(ref, (el: HTMLDivElement | null) => {
        if (el && el.clientHeight && el.clientHeight !== viewport) setViewport(el.clientHeight);
      })}
      className={cx(styles.viewport, className)}
      style={{ height, ...style }}
      onScroll={(e) => {
        setScrollTop(e.currentTarget.scrollTop);
        onScroll?.(e);
      }}
    >
      <div className={styles.spacer} style={{ height: items.length * itemHeight }}>
        {visible.map(({ item, index }) => (
          <div
            key={getKey ? getKey(item, index) : index}
            className={styles.row}
            style={{ height: itemHeight, transform: `translateY(${index * itemHeight}px)` }}
          >
            {renderItem(item, index)}
          </div>
        ))}
      </div>
    </div>
  );
}
