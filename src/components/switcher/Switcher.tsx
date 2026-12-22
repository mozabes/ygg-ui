import type { ElementType } from 'react';
import { cx } from '../../internal/cx';
import type { StyleWithVars } from '../../internal/overlay';
import type { PropsOf } from '../../internal/props';
import { spacing, type Spacing } from '../../internal/spacing';
import styles from './Switcher.module.css';

export type SwitcherProps = PropsOf<
  'div',
  {
    /** Its own width, any CSS length, under which the row becomes a stack. */
    threshold?: string;
    /** Space between the children, from the spacing scale. */
    gap?: Spacing;
    /** Placement across the row. */
    align?: 'start' | 'center' | 'end' | 'stretch';
    /** Element to render, e.g. `ul`. */
    as?: ElementType;
  }
>;

/**
 * Equal columns that all become one stack at once, never two and then a leftover. It measures the
 * room it has, not the screen, so it works the same in a page, a card or a drawer.
 */
export function Switcher({ threshold = '30rem', gap = 'medium', align = 'stretch', as: Tag = 'div', className, style, ...rest }: SwitcherProps) {
  return (
    <Tag
      data-slot="switcher"
      {...rest}
      className={cx(styles.switcher, styles[align], className)}
      style={{ '--ygg-switcher-threshold': threshold, gap: spacing(gap), ...style } as StyleWithVars}
    />
  );
}
