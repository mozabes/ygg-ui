import type { ElementType, ReactNode } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { spacing, type Spacing } from '../../internal/spacing';
import styles from './Cover.module.css';

export type CoverProps = PropsOf<
  'div',
  {
    /** Held at the top: a logo, a back link. */
    top?: ReactNode;
    /** Held at the bottom: fine print, a hint. */
    bottom?: ReactNode;
    /** Least height, any CSS length. Taller content grows it. */
    minHeight?: string;
    /** Space around the edge and between the parts, from the spacing scale. */
    padding?: Spacing;
    /** Element to render, e.g. `main`. */
    as?: ElementType;
  }
>;

/**
 * A screen's worth of space with its children in the middle, and something held at the top and
 * bottom: a sign-in, a welcome, a 404. The middle stays in the middle of the whole height, however
 * tall the top and bottom are, for as long as there is room.
 *
 * Parts (`data-slot`): `cover`, `cover-top`, `cover-body`, `cover-bottom`.
 */
export function Cover({ top, bottom, minHeight = '100dvh', padding = 'large', as: Tag = 'div', children, className, style, ...rest }: CoverProps) {
  return (
    <Tag data-slot="cover" {...rest} className={cx(styles.cover, className)} style={{ minHeight, padding: spacing(padding), gap: spacing(padding), ...style }}>
      <div data-slot="cover-top">{top}</div>
      <div data-slot="cover-body" className={styles.body}>{children}</div>
      <div data-slot="cover-bottom" className={styles.bottom}>{bottom}</div>
    </Tag>
  );
}
