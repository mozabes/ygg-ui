import { useEffect, useRef, type ReactNode } from 'react';
import { cx } from './cx';
import type { PropsOf } from './props';
import { mergeRefs } from './refs';
import { useFieldIds, type ControlSize } from './field';
import { slot } from './slot';
import styles from './choice.module.css';

export type ChoiceProps = PropsOf<
  'input',
  {
    /** Text beside the control. Clicking it counts too. */
    label?: ReactNode;
    /** Shown under the label, and read out with the control. */
    helpText?: ReactNode;
    /** Replaces the help text and marks the control invalid. `false`, `null` and `''` mean no error. */
    error?: ReactNode;
    /** Size of the box and the text. */
    size?: ControlSize;
    /** Checkbox only: neither on nor off, e.g. "select all" with some selected. */
    indeterminate?: boolean;
  }
>;

/** Shared body of Checkbox / Radio / Switch. */
export function Choice({
  kind,
  label,
  helpText,
  error: ownError,
  size = 'medium',
  indeterminate = false,
  disabled,
  className,
  style,
  id,
  'aria-describedby': describedBy,
  'aria-invalid': invalid,
  ref,
  ...rest
}: ChoiceProps & { kind: 'box' | 'radio' | 'switch' }) {
  const el = useRef<HTMLInputElement>(null);
  const { descId, description, error, controlAria } = useFieldIds({ id, name: rest.name, helpText, error: ownError, 'aria-describedby': describedBy, 'aria-invalid': invalid });
  const name = { box: 'checkbox', radio: 'radio', switch: 'switch' }[kind];
  useEffect(() => {
    if (el.current) el.current.indeterminate = indeterminate;
  }, [indeterminate]);

  return (
    <span data-slot={slot(name)} className={cx(styles.choice, styles[size], disabled && styles.disabled, className)} style={style}>
      <label data-slot={slot(name, 'label')} className={styles.row}>
        <input
          type={kind === 'radio' ? 'radio' : 'checkbox'}
          role={kind === 'switch' ? 'switch' : undefined}
          {...rest}
          {...controlAria}
          data-slot={slot(name, 'input')}
          ref={mergeRefs(ref, el)}
          disabled={disabled}
          className={styles[kind]}
        />
        {label}
      </label>
      {description && (
        <span data-slot={slot(name, error ? 'error' : 'help')} id={descId} className={cx(styles.help, !!error && styles.error)}>
          {description}
        </span>
      )}
    </span>
  );
}
