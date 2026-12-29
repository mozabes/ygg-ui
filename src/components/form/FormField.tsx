import { cloneElement, type ReactElement, type ReactNode } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { FormErrorsContext } from '../../internal/formErrors';
import { useFieldIds } from '../../internal/field';
import { Label } from '../label/Label';
import styles from './FormField.module.css';

interface ControlProps {
  id?: string;
  'aria-describedby'?: string;
  'aria-invalid'?: boolean;
  disabled?: boolean;
  required?: boolean;
  name?: string;
}

export type FormFieldProps = Omit<PropsOf<'div'>, 'children'> & {
  /** Visible label, tied to the control. */
  label?: ReactNode;
  /** Shown under the control, and read out with it. */
  helpText?: ReactNode;
  /** Replaces the help text and marks the control invalid. `false`, `null` and `''` mean no error. */
  error?: ReactNode;
  /** Marks the label and passes `required` to the control. */
  required?: boolean;
  /** Dims the label and passes `disabled` to the control. */
  disabled?: boolean;
  /** One control that accepts `id`, `aria-*`, `disabled` and `required`. */
  children: ReactElement<ControlProps>;
};

/**
 * Label / help text / error around any single control: clones its child to wire up `id`,
 * `aria-describedby` and `aria-invalid`. The library's own inputs already take `label` etc.
 * directly; use this for third-party or custom controls.
 */
export function FormField({ label, helpText, error, required = false, disabled = false, children, className, ...rest }: FormFieldProps) {
  const { controlId, descId, description, error: shown, controlAria } = useFieldIds({
    ...children.props,
    helpText,
    error,
  });
  return (
    <div data-slot="form-field" {...rest} className={cx(styles.field, className)}>
      {label && (
        <Label htmlFor={controlId} required={required} disabled={disabled}>
          {label}
        </Label>
      )}
      {/* The message shows here; without this, a ygg-ui control inside would repeat it. */}
      <FormErrorsContext.Provider value={null}>
      {cloneElement(children, {
        ...(controlAria as ControlProps),
        disabled: disabled || children.props.disabled,
        required: required || children.props.required,
      })}
      </FormErrorsContext.Provider>
      {description && (
        <div id={descId} className={shown ? styles.error : styles.helpText}>
          {description}
        </div>
      )}
    </div>
  );
}
