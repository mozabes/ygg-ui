import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import styles from './ScrollArea.module.css';

export type ScrollAreaProps = PropsOf<'div', { height?: string | number; direction?: 'vertical' | 'horizontal' | 'both' }>;

/** A focusable scroll container (so keyboard users can scroll it) with themed scrollbars. */
export function ScrollArea({ height, direction = 'vertical', className, style, ...rest }: ScrollAreaProps) {
  return (
    <div
      tabIndex={0}
      role="group"
      {...rest}
      className={cx(styles.area, styles[direction], className)}
      style={height !== undefined ? { height, ...style } : style}
    />
  );
}
