import { useMemo, useState, type ReactNode } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import styles from './VirtualList.module.css';

export type VirtualListProps<T> = Omit<PropsOf<'div'>, 'children'> & {
  items: T[];
  itemHeight: number;
  height: number | string;
  overscan?: number;
  renderItem: (item: T, index: number) => ReactNode;
  /** Stable key per item. Default: index. */
  getKey?: (item: T, index: number) => string | number;
};

/** Fixed-row-height windowed list: renders only the visible rows plus `overscan`. */
export function VirtualList<T>({ items, itemHeight, height, overscan = 3, renderItem, getKey, className, style, onScroll, ...rest }: VirtualListProps<T>) {
  const [scrollTop, setScrollTop] = useState(0);
  const [viewport, setViewport] = useState(typeof height === 'number' ? height : 600);
  const start = Math.max(0, Math.floor(scrollTop / itemHeight) - overscan);
  const end = Math.min(items.length, start + Math.ceil(viewport / itemHeight) + overscan * 2);
  const visible = useMemo(() => items.slice(start, end).map((item, i) => ({ item, index: start + i })), [items, start, end]);

  return (
    <div
      tabIndex={0}
      role="group"
      {...rest}
      ref={(el) => {
        if (el && el.clientHeight && el.clientHeight !== viewport) setViewport(el.clientHeight);
      }}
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
