import type { ElementType } from 'react';
import { cx } from '../../internal/cx';
import type { StyleWithVars } from '../../internal/overlay';
import type { PropsOf } from '../../internal/props';
import { mergeRefs } from '../../internal/refs';
import { spacing, type Spacing } from '../../internal/spacing';
import { useScrolls } from '../../internal/useScrolls';
import styles from './Reel.module.css';

export type ReelProps = PropsOf<
  'div',
  {
    /** Width of every child, any CSS length. Without it each is as wide as its content. */
    itemWidth?: string;
    /** Space between the children, from the spacing scale. */
    gap?: Spacing;
    /** Come to rest with a child at the start. */
    snap?: boolean;
    /** Hide the scrollbar. The cut-off child at the edge is then the only sign there is more. */
    hideScrollbar?: boolean;
    /** Element to render, e.g. `ul`. */
    as?: ElementType;
    /** Names the strip. Say what it holds, e.g. "Recent films". */
    'aria-label'?: string;
  }
>;

/**
 * One row that scrolls sideways: a shelf of posters, chips on a phone. For one slide at a time with
 * buttons, use `Carousel`.
 */
export function Reel({ itemWidth, gap = 'medium', snap = false, hideScrollbar = false, as: Tag = 'div', className, style, ref, ...rest }: ReelProps) {
  const [own, scrolls] = useScrolls<HTMLDivElement>();
  return (
    <Tag
      data-slot="reel"
      // A list keeps being a list.
      role={Tag === 'div' ? 'group' : undefined}
      tabIndex={scrolls ? 0 : undefined}
      {...rest}
      ref={mergeRefs(ref, own)}
      className={cx(styles.reel, itemWidth !== undefined && styles.sized, snap && styles.snap, hideScrollbar && styles.bare, className)}
      style={{ '--ygg-reel-item-width': itemWidth, gap: spacing(gap), ...style } as StyleWithVars}
    />
  );
}
