import type { CSSProperties, ReactNode } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { spacing, type Spacing } from '../../internal/spacing';
import styles from './MediaHeader.module.css';

export type MediaHeaderProps = PropsOf<
  'div',
  {
    /** The picture: an `Image`, or an `Avatar size="2xLarge"` for a person. An Image fills `imageWidth`. */
    image: ReactNode;
    /** Width of the picture's column, any CSS length. Leave it out to use the picture's own width. */
    imageWidth?: string;
    /** Where the words sit against the picture. */
    align?: 'start' | 'center' | 'end';
    /** Space between the words, buttons and other children, from the spacing scale. */
    gap?: Spacing;
  }
>;

/**
 * The top of one thing's page: its picture beside its title, details and buttons. The words drop
 * under the picture when there isn't room beside it.
 */
export function MediaHeader({ image, imageWidth, align = 'end', gap = 'small', className, style, children, ...rest }: MediaHeaderProps) {
  return (
    <div data-slot="media-header" {...rest} className={cx(styles.header, styles[align], className)} style={{ '--ygg-media-header-gap': spacing(gap), ...style } as CSSProperties}>
      <div className={styles.image} style={{ width: imageWidth }}>{image}</div>
      <div className={styles.body}>{children}</div>
    </div>
  );
}
