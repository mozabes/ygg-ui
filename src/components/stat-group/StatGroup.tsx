import { Children, Fragment, isValidElement } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { spacing, type Spacing } from '../../internal/spacing';
import styles from './StatGroup.module.css';

export type StatGroupProps = PropsOf<
  'div',
  {
    /** Columns per row. Default: one per child. Cells wrap below `minCellWidth`. */
    columns?: number;
    /** Narrowest a cell may get before the group wraps to another row. Default `5rem`. */
    minCellWidth?: string;
    /** Draw a bordered box with hairlines between the cells (they survive wrapping). */
    divided?: boolean;
    /** Text alignment inside each cell. Default `center`. */
    align?: 'start' | 'center';
    /** Gap between cells when not `divided`. Default `small`. */
    gap?: Spacing;
  }
>;

/** Counts children, looking through fragments (`<>...</>`) and skipping `null`/`false`. */
function countCells(children: ReactNode): number {
  return Children.toArray(children).reduce<number>(
    (n, c) => n + (isValidElement<{ children?: ReactNode }>(c) && c.type === Fragment ? countCells(c.props.children) : 1),
    0,
  );
}

/** A row of equal-width Stats: a record strip, a tile row. Children are `<Stat>`s. */
export function StatGroup({ columns, minCellWidth = '5rem', divided = false, align = 'center', gap = 'small', className, style, children, ...rest }: StatGroupProps) {
  const n = columns ?? Math.max(1, countCells(children));
  const css = {
    gridTemplateColumns: `repeat(auto-fit, minmax(max(${minCellWidth}, calc((100% - ${n - 1} * var(--_gap)) / ${n})), 1fr))`,
    '--_gap': divided ? '1px' : spacing(gap),
    ...style,
  } as CSSProperties;
  return (
    <div role="group" data-slot="stat-group" {...rest} className={cx(styles.group, divided && styles.divided, align === 'center' && styles.center, className)} style={css}>
      {children}
    </div>
  );
}
