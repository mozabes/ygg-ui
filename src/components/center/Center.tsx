import type { ElementType } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import styles from './Center.module.css';

export type CenterProps = PropsOf<
  'div',
  {
    /** Least height, any CSS length: `100%` of a sized parent, `20rem` of a panel. */
    minHeight?: string;
    /** Sit in a line of text or a row, as wide as its content. */
    inline?: boolean;
    /** Element to render. */
    as?: ElementType;
  }
>;

/**
 * Puts its children in the middle, both ways. For a whole screen use `Cover`, and for a centred
 * column of text use `Container`.
 */
export function Center({ minHeight, inline = false, as: Tag = 'div', className, style, ...rest }: CenterProps) {
  return <Tag data-slot="center" {...rest} className={cx(styles.center, inline && styles.inline, className)} style={{ minHeight, ...style }} />;
}
