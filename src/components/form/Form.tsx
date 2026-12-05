import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import styles from './Form.module.css';

export type FormProps = PropsOf<'form'>;

/** A `<form>` that lays fields out with consistent vertical rhythm. Native validation UI is off. */
export function Form({ className, noValidate = true, ...rest }: FormProps) {
  return <form noValidate={noValidate} {...rest} className={cx(styles.form, className)} />;
}
