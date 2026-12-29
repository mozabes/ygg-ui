import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import styles from './Label.module.css';

export type LabelProps = PropsOf<'label', {
  /** Add an asterisk. Set `required` on the control itself too. */
  required?: boolean;
  disabled?: boolean;
}>;

/** Label for a form control you build yourself; library fields have their own `label`. */
export function Label({ required = false, disabled = false, children, className, ...rest }: LabelProps) {
  return (
    <label data-slot="label" {...rest} className={cx(styles.label, disabled && styles.disabled, className)}>
      {children}
      {required && (
        <span className={styles.required} aria-hidden="true">
          {' '}*
        </span>
      )}
    </label>
  );
}
