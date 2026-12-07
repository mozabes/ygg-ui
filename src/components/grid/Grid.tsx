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
    gap?: GridGap;
  }
>;

const gapClass = (g: GridGap) => `gap${g.charAt(0).toUpperCase()}${g.slice(1)}`;

/** Grid with a fixed number of columns, or responsive ones that stack on a phone (`minColumnWidth`). */
export function Grid({ columns = 12, minColumnWidth, gap = 'medium', className, style, ...rest }: GridProps) {
  const template = minColumnWidth
    ? `repeat(auto-fill, minmax(min(${minColumnWidth}, 100%), 1fr))`
    : `repeat(${columns}, minmax(0, 1fr))`;
  return <div {...rest} className={cx(styles.grid, styles[gapClass(gap)], className)} style={{ gridTemplateColumns: template, ...style }} />;
}
