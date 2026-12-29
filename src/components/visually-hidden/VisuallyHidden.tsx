import type { ElementType } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import styles from './VisuallyHidden.module.css';

export type VisuallyHiddenProps = PropsOf<'span', {
  /** Element to render. */
  as?: ElementType;
}>;

/** Hides content visually while keeping it in the accessibility tree. */
export function VisuallyHidden({ as: Component = 'span', className, ...rest }: VisuallyHiddenProps) {
  return <Component data-slot="visually-hidden" {...rest} className={cx(styles.hidden, className)} />;
}
