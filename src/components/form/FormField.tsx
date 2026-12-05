import { cloneElement, useId, type ReactElement, type ReactNode } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { Label } from '../label/Label';
import styles from './FormField.module.css';

interface ControlProps {
  id?: string;
  'aria-describedby'?: string;
  'aria-invalid'?: boolean;
  disabled?: boolean;
}

export type FormFieldProps = Omit<PropsOf<'div'>, 'children'> & {
  label?: ReactNode;
  helpText?: ReactNode;
  error?: ReactNode;
  required?: boolean;
  disabled?: boolean;
  children: ReactElement<ControlProps>;
};

/**
 * Label / help text / error around any single control: clones its child to wire up `id`,
 * `aria-describedby` and `aria-invalid`. The library's own inputs already take `label` etc.
 * directly; use this for third-party or custom controls.
 */
export function FormField({ label, helpText, error, required = false, disabled = false, children, className, ...rest }: FormFieldProps) {
  const generated = useId();
  const descId = useId();
  const id = children.props.id ?? generated;
  const description = error ?? helpText;
  return (
    <div {...rest} className={cx(styles.field, className)}>
      {label && (
        <Label htmlFor={id} required={required} disabled={disabled}>
          {label}
        </Label>
      )}
      {cloneElement(children, {
        id,
        'aria-describedby': description ? descId : children.props['aria-describedby'],
        'aria-invalid': error ? true : children.props['aria-invalid'],
        disabled: disabled || children.props.disabled,
      })}
      {description && (
        <div id={descId} className={error ? styles.error : styles.helpText}>
          {description}
        </div>
      )}
    </div>
  );
}
