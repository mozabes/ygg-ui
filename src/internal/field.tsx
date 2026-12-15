import { useId, type CSSProperties, type ReactNode } from 'react';
import { cx } from './cx';
import { useFormError } from './formErrors';
import { slot } from './slot';
import styles from './field.module.css';

export type ControlSize = 'small' | 'medium' | 'large';

/** The label / help text / error props every form control takes. */
export interface FieldProps {
  /** Visible label, tied to the control. */
  label?: ReactNode;
  /** Shown under the control, and read out with it. */
  helpText?: ReactNode;
  /**
   * Replaces the help text and marks the control invalid. `false`, `null` and `''` mean no error, so
   * `error={touched && 'Required'}` works. Inside a `Form`, its message for this field shows when this is empty.
   */
  error?: ReactNode;
  /** Marks the label with an asterisk. Inside a `Form`, an empty field stops the submit and says so. */
  required?: boolean;
}

interface FieldIdsInput {
  id?: string;
  /** The control's form name, so a surrounding `Form` can address an error to it. */
  name?: string;
  helpText?: ReactNode;
  error?: ReactNode;
  /** For controls the browser can't check (a button that opens a calendar): required and still empty. */
  missing?: boolean;
  'aria-describedby'?: string;
  'aria-invalid'?: boolean | 'true' | 'false' | 'grammar' | 'spelling';
}

/**
 * Ids and ARIA props tying a control to its label and description. Spread the result into
 * `FieldShell` and its `controlAria` onto the control.
 */
export function useFieldIds({ id, name, helpText, error: ownError, missing, ...aria }: FieldIdsInput) {
  const generated = useId();
  const descId = useId();
  const controlId = id ?? generated;
  const formError = useFormError(controlId, name, missing);
  const error = ownError || formError || undefined;
  const description = error ?? helpText;
  const describedBy = [description ? descId : undefined, aria['aria-describedby']].filter(Boolean).join(' ') || undefined;
  return {
    controlId,
    descId,
    description,
    error,
    controlAria: {
      'data-ygg-field': '',
      'data-ygg-missing': missing ? '' : undefined,
      id: controlId,
      'aria-describedby': describedBy,
      'aria-invalid': error ? true : aria['aria-invalid'],
    },
  };
}

interface FieldShellProps extends FieldProps {
  /** From `useFieldIds`. */
  controlId: string;
  /** From `useFieldIds`. */
  descId: string;
  /** From `useFieldIds`: the error, or else the help text. */
  description?: ReactNode;
  disabled?: boolean;
  className?: string;
  style?: CSSProperties;
  /** The control, with `controlAria` on it. */
  children: ReactNode;
  /** Render the label as a <span> (for controls that aren't labelable, e.g. a radio group). */
  labelAs?: 'label' | 'span';
  /** Component name for `data-slot` on the wrapper, label and help or error text. */
  slotName?: string;
}

/** Label above, control, description below. */
export function FieldShell({
  label,
  required,
  error,
  controlId,
  descId,
  description,
  disabled,
  className,
  style,
  labelAs = 'label',
  slotName,
  children,
}: FieldShellProps) {
  const Label = labelAs;
  return (
    <div data-slot={slot(slotName)} className={cx(styles.field, disabled && styles.disabled, className)} style={style}>
      {label && (
        <Label data-slot={slot(slotName, 'label')} className={styles.label} htmlFor={labelAs === 'label' ? controlId : undefined} id={`${controlId}-label`}>
          {label}
          {required && (
            <span className={styles.required} aria-hidden="true">
              *
            </span>
          )}
        </Label>
      )}
      {children}
      {description && (
        <div data-slot={slot(slotName, error ? 'error' : 'help')} id={descId} className={error ? styles.error : styles.help}>
          {description}
        </div>
      )}
    </div>
  );
}

export { styles as fieldStyles };
