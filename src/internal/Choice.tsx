import { useEffect, useId, useRef, type ReactNode } from 'react';
import { cx } from './cx';
import type { PropsOf } from './props';
import { mergeRefs } from './refs';
import type { ControlSize } from './field';
import styles from './choice.module.css';

export type ChoiceProps = PropsOf<
  'input',
  {
    label?: ReactNode;
    helpText?: ReactNode;
    size?: ControlSize;
    indeterminate?: boolean;
  }
>;

/** Shared body of Checkbox / Radio / Switch. */
export function Choice({
  kind,
  label,
  helpText,
  size = 'medium',
  indeterminate = false,
  disabled,
  className,
  style,
  ref,
  ...rest
}: ChoiceProps & { kind: 'box' | 'radio' | 'switch' }) {
  const el = useRef<HTMLInputElement>(null);
  const helpId = useId();
  useEffect(() => {
    if (el.current) el.current.indeterminate = indeterminate;
  }, [indeterminate]);

  return (
    <span className={cx(styles.choice, styles[size], disabled && styles.disabled, className)} style={style}>
      <label className={styles.row}>
        <input
          type={kind === 'radio' ? 'radio' : 'checkbox'}
          role={kind === 'switch' ? 'switch' : undefined}
          aria-describedby={helpText ? helpId : undefined}
          {...rest}
          ref={mergeRefs(ref, el)}
          disabled={disabled}
          className={styles[kind]}
        />
        {label}
      </label>
      {helpText && (
        <span id={helpId} className={styles.help}>
          {helpText}
        </span>
      )}
    </span>
  );
}
