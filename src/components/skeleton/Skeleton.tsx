import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import styles from './Skeleton.module.css';

export type SkeletonEffect = 'pulse' | 'sheen' | 'none';

export type SkeletonProps = PropsOf<
  'div',
  {
    /** A fade, a moving shine, or still. */
    effect?: SkeletonEffect;
    /** Any CSS length. Default: all of the space. */
    width?: string;
    /** Any CSS length. */
    height?: string;
    /** Any CSS length. */
    borderRadius?: string;
    /** Render as a circle (width = height). */
    circle?: boolean;
  }
>;

/** Grey placeholder shape shown while content is loading. */
export function Skeleton({
  effect = 'pulse',
  width,
  height = '1rem',
  borderRadius,
  circle = false,
  className,
  style,
  ...rest
}: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      data-slot="skeleton"
      {...rest}
      className={cx(styles.skeleton, styles[effect], circle && styles.circle, className)}
      style={{ width: circle ? height : width, height, borderRadius, ...style }}
    />
  );
}
