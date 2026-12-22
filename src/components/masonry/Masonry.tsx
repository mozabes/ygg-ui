import type { ElementType } from 'react';
import { cx } from '../../internal/cx';
import type { StyleWithVars } from '../../internal/overlay';
import type { PropsOf } from '../../internal/props';
import { spacing, type Spacing } from '../../internal/spacing';
import styles from './Masonry.module.css';

export type MasonryProps = PropsOf<
  'div',
  {
    /** As many columns of at least this width as fit, any CSS length. */
    minColumnWidth?: string;
    /** Never more columns than this. */
    maxColumns?: number;
    /** Space between the children, both ways, from the spacing scale. */
    gap?: Spacing;
    /** Element to render, e.g. `ul`. */
    as?: ElementType;
  }
>;

/**
 * Columns of things with different heights, packed with no holes: photos, notes, quotes. They read
 * down each column, then on to the next. When left-to-right order matters, use `Grid`.
 */
export function Masonry({ minColumnWidth = '16rem', maxColumns, gap = 'medium', as: Tag = 'div', className, style, ...rest }: MasonryProps) {
  return (
    <Tag
      data-slot="masonry"
      {...rest}
      className={cx(styles.masonry, className)}
      style={{ columnWidth: minColumnWidth, columnCount: maxColumns, '--ygg-masonry-gap': spacing(gap), ...style } as StyleWithVars}
    />
  );
}
