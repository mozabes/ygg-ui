import type { ElementType } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import styles from './Stack.module.css';

export type StackGap = 'none' | '3xSmall' | '2xSmall' | 'xSmall' | 'small' | 'medium' | 'large' | 'xLarge' | '2xLarge' | '3xLarge' | '4xLarge';
export type StackAlign = 'start' | 'center' | 'end' | 'stretch' | 'baseline';
export type StackJustify = 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly';

export type StackProps = PropsOf<
  'div',
  {
    /** Stacked, or side by side. */
    direction?: 'row' | 'column';
    /** Space between the children, from the spacing scale. */
    gap?: StackGap;
    /** Placement across the direction. */
    align?: StackAlign;
    /** Placement along the direction. */
    justify?: StackJustify;
    /** Let a row break onto more lines. */
    wrap?: boolean;
    /** Grow to fill the free space of a flex parent. */
    grow?: boolean;
    /** Inner padding, from the same spacing scale as `gap`. */
    padding?: StackGap;
    /** Element to render, e.g. 'ul' or 'section'. */
    as?: ElementType;
  }
>;

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Flexbox layout primitive. */
export function Stack({
  direction = 'column',
  gap = 'medium',
  align = 'stretch',
  justify = 'start',
  wrap = false,
  grow = false,
  padding,
  as: Component = 'div',
  className,
  ...rest
}: StackProps) {
  return (
    <Component
      data-slot="stack"
      {...rest}
      className={cx(
        styles.stack,
        styles[direction],
        styles[`gap${cap(gap)}`],
        styles[`align${cap(align)}`],
        styles[`justify${cap(justify)}`],
        wrap && styles.wrap,
        grow && styles.grow,
        padding && styles[`pad${cap(padding)}`],
        className,
      )}
    />
  );
}
