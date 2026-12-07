import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import styles from './Skeleton.module.css';

export type SkeletonEffect = 'pulse' | 'sheen' | 'none';

export type SkeletonProps = PropsOf<
  'div',
  {
    effect?: SkeletonEffect;
    width?: string;
    height?: string;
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
      {...rest}
      className={cx(styles.skeleton, styles[effect], circle && styles.circle, className)}
      style={{ width: circle ? height : width, height, borderRadius, ...style }}
    />
  );
}
