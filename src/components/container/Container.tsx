import type { ElementType } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import styles from './Container.module.css';

export type ContainerSize = 'xSmall' | 'small' | 'medium' | 'large' | 'xLarge' | 'full' | 'custom';
export type ContainerProps = PropsOf<
  'div',
  {
    size?: ContainerSize;
    centered?: boolean;
    /** Side gutters (default on). Turn off to cap a reading width inside an already padded page. */
    gutter?: boolean;
    /** Element to render, e.g. `main`. */
    as?: ElementType;
  }
>;

/** Centred page column with a maximum width and side gutters. */
export function Container({ size = 'large', centered = true, gutter = true, as: Tag = 'div', className, ...rest }: ContainerProps) {
  return <Tag {...rest} className={cx(styles.container, styles[size], centered && styles.centered, !gutter && styles.flush, className)} />;
}
