import type { CSSProperties } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import styles from './FormRow.module.css';

export type FormRowProps = PropsOf<
  'div',
  {
    /** Narrowest a field may get before the fields wrap, any CSS length. */
    minFieldWidth?: string;
  }
>;

/** Fields side by side in equal widths (first and last name), one above the other when there isn't room. */
export function FormRow({ minFieldWidth = '8rem', className, style, ...rest }: FormRowProps) {
  return <div data-slot="form-row" {...rest} className={cx(styles.row, className)} style={{ '--ygg-form-row-min': minFieldWidth, ...style } as CSSProperties} />;
}
