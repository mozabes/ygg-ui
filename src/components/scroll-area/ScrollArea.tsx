import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import styles from './ScrollArea.module.css';

export type ScrollAreaProps = PropsOf<'div', {
  /** Height past which it scrolls. A number is px. */
  height?: string | number;
  /** Which way it scrolls. */
  direction?: 'vertical' | 'horizontal' | 'both';
}>;

/** A focusable scroll container (so keyboard users can scroll it) with themed scrollbars. */
export function ScrollArea({ height, direction = 'vertical', className, style, ...rest }: ScrollAreaProps) {
  return (
    <div
      tabIndex={0}
      role="group"
      data-slot="scroll-area"
      {...rest}
      className={cx(styles.area, styles[direction], className)}
      style={height !== undefined ? { height, ...style } : style}
    />
  );
}
