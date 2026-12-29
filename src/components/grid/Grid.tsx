import type { CSSProperties, ElementType } from 'react';
import { cx } from '../../internal/cx';
import type { StyleWithVars } from '../../internal/overlay';
import type { PropsOf } from '../../internal/props';
import styles from './Grid.module.css';

export type GridGap = 'none' | '3xSmall' | '2xSmall' | 'xSmall' | 'small' | 'medium' | 'large' | 'xLarge' | '2xLarge' | '3xLarge' | '4xLarge';

export type GridProps = PropsOf<
  'div',
  {
    /** Fixed column count. Ignored when `minColumnWidth` is set. */
    columns?: number;
    /** Responsive: fit as many columns of at least this width as the row allows, e.g. "14rem". */
    minColumnWidth?: string;
    /** Space between cells, from the spacing scale. */
    gap?: GridGap;
    /**
     * Two columns where the first (`start`) or last (`end`) child is a side column of `asideWidth`
     * and the other fills. Stacks on narrow screens.
     */
    aside?: 'start' | 'end';
    /** Width of the side column, any CSS length. */
    asideWidth?: string;
    /** Keep the side column in view while the other scrolls. */
    stickyAside?: boolean;
    /** With `columns`: one column on a screen under 40rem, whatever the children span. */
    collapse?: boolean;
    /** Element to render, e.g. `ul`. */
    as?: ElementType;
  }
>;

const gapClass = (g: GridGap) => `gap${g.charAt(0).toUpperCase()}${g.slice(1)}`;

/**
 * Grid with a fixed number of columns, responsive ones that stack on a phone (`minColumnWidth`), or a
 * side column beside a main one (`aside`, stacked on screens up to 60rem). Wrap a child in `GridItem`
 * to span columns or rows; a child with `data-span="full"` takes the whole row.
 */
export function Grid({ columns = 12, minColumnWidth, gap = 'medium', aside, asideWidth = '18rem', stickyAside = false, collapse = false, as: Tag = 'div', className, style, ...rest }: GridProps) {
  const template = minColumnWidth
    ? `repeat(auto-fill, minmax(min(${minColumnWidth}, 100%), 1fr))`
    : `repeat(${columns}, minmax(0, 1fr))`;
  return (
    <Tag
      data-slot="grid"
      {...rest}
      className={cx(styles.grid, styles[gapClass(gap)], aside && styles[aside === 'start' ? 'asideStart' : 'asideEnd'], aside && stickyAside && styles.sticky, !aside && collapse && styles.collapse, className)}
      style={aside ? ({ '--ygg-aside-width': asideWidth, ...style } as CSSProperties) : ({ '--ygg-grid-columns': template, ...style } as CSSProperties)}
    />
  );
}

export type GridItemProps = PropsOf<
  'div',
  {
    /** Columns it takes, or `full` for the whole row. Not more than the grid has. */
    span?: number | 'full';
    /** Rows it takes. */
    rowSpan?: number;
    /** Column it starts at, from 1. */
    start?: number;
    /** Element to render, e.g. `li`. */
    as?: ElementType;
  }
>;

/** A cell of a `Grid` that takes more than one column or row: a 12-column page, a bento of cards. */
export function GridItem({ span = 1, rowSpan = 1, start, as: Tag = 'div', className, style, ...rest }: GridItemProps) {
  const column = span === 'full' ? '1 / -1' : `${start ?? 'auto'} / span ${span}`;
  return <Tag data-slot="grid-item" {...rest} className={cx(styles.item, className)} style={{ '--ygg-grid-column': column, '--ygg-grid-row': `span ${rowSpan}`, ...style } as StyleWithVars} />;
}
