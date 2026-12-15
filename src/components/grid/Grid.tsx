import type { CSSProperties } from 'react';
import { cx } from '../../internal/cx';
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
  }
>;

const gapClass = (g: GridGap) => `gap${g.charAt(0).toUpperCase()}${g.slice(1)}`;

/**
 * Grid with a fixed number of columns, responsive ones that stack on a phone (`minColumnWidth`), or a
 * side column beside a main one (`aside`). A child with `data-span="full"` takes the whole row.
 */
export function Grid({ columns = 12, minColumnWidth, gap = 'medium', aside, asideWidth = '18rem', stickyAside = false, className, style, ...rest }: GridProps) {
  const template = minColumnWidth
    ? `repeat(auto-fill, minmax(min(${minColumnWidth}, 100%), 1fr))`
    : `repeat(${columns}, minmax(0, 1fr))`;
  return (
    <div
      {...rest}
      className={cx(styles.grid, styles[gapClass(gap)], aside && styles[aside === 'start' ? 'asideStart' : 'asideEnd'], aside && stickyAside && styles.sticky, className)}
      style={aside ? ({ '--ygg-aside-width': asideWidth, ...style } as CSSProperties) : { gridTemplateColumns: template, ...style }}
    />
  );
}
