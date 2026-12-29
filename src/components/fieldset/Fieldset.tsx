import type { ReactNode } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import styles from './Fieldset.module.css';

export type FieldsetProps = PropsOf<'fieldset', {
  /** Title of the group, read out with each control in it. */
  legend?: ReactNode;
}>;

/** Groups related controls; `disabled` cascades to every descendant control natively. */
export function Fieldset({ legend, children, className, ...rest }: FieldsetProps) {
  return (
    <fieldset data-slot="fieldset" {...rest} className={cx(styles.fieldset, className)}>
      {legend && <legend className={styles.legend}>{legend}</legend>}
      <div className={styles.body}>{children}</div>
    </fieldset>
  );
}
