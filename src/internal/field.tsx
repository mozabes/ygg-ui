import { useId, type CSSProperties, type ReactNode } from 'react';
import { cx } from './cx';
import styles from './field.module.css';

export type ControlSize = 'small' | 'medium' | 'large';

/** The label / help text / error props every form control takes. */
export interface FieldProps {
  label?: ReactNode;
  helpText?: ReactNode;
  /** Replaces the help text and marks the control invalid. */
  error?: ReactNode;
  required?: boolean;
}

interface FieldIdsInput {
  id?: string;
  helpText?: ReactNode;
  error?: ReactNode;
  'aria-describedby'?: string;
  'aria-invalid'?: boolean | 'true' | 'false' | 'grammar' | 'spelling';
}

/** Ids and ARIA props tying a control to its label and description. */
export function useFieldIds({ id, helpText, error, ...aria }: FieldIdsInput) {
  const generated = useId();
  const descId = useId();
  const controlId = id ?? generated;
  const description = error ?? helpText;
  const describedBy = [description ? descId : undefined, aria['aria-describedby']].filter(Boolean).join(' ') || undefined;
  return {
    controlId,
    descId,
    description,
    controlAria: {
      id: controlId,
      'aria-describedby': describedBy,
      'aria-invalid': error ? true : aria['aria-invalid'],
    },
  };
}

interface FieldShellProps extends FieldProps {
  controlId: string;
  descId: string;
  description?: ReactNode;
  disabled?: boolean;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
  /** Render the label as a <span> (for controls that aren't labelable, e.g. a radio group). */
  labelAs?: 'label' | 'span';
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
  children,
}: FieldShellProps) {
  const Label = labelAs;
  return (
    <div className={cx(styles.field, disabled && styles.disabled, className)} style={style}>
      {label && (
        <Label className={styles.label} htmlFor={labelAs === 'label' ? controlId : undefined} id={`${controlId}-label`}>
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
        <div id={descId} className={error ? styles.error : styles.help}>
          {description}
        </div>
      )}
    </div>
  );
}

export { styles as fieldStyles };
