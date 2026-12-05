import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { ChevronDownIcon } from '../../internal/icons';
import { FieldShell, fieldStyles as f, useFieldIds, type ControlSize, type FieldProps } from '../../internal/field';
import styles from './Select.module.css';

export type SelectSize = ControlSize;

export type SelectProps = PropsOf<
  'select',
  FieldProps & {
    size?: SelectSize;
    /** Disabled first option shown while nothing is chosen. */
    placeholder?: string;
  }
>;

/** A native `<select>`; children are `<option>` / `<optgroup>`. */
export function Select({
  label,
  helpText,
  error,
  required,
  size = 'medium',
  placeholder,
  disabled,
  className,
  style,
  id,
  value,
  defaultValue,
  children,
  'aria-describedby': describedBy,
  'aria-invalid': invalid,
  ...rest
}: SelectProps) {
  const ids = useFieldIds({ id, helpText, error, 'aria-describedby': describedBy, 'aria-invalid': invalid });
  return (
    <FieldShell {...ids} label={label} required={required} error={error} disabled={disabled} className={className} style={style}>
      <div className={cx(f.control, f[size], styles.control)}>
        <select
          {...rest}
          {...ids.controlAria}
          className={cx(f.native, styles.select)}
          value={value}
          defaultValue={value === undefined && placeholder ? (defaultValue ?? '') : defaultValue}
          disabled={disabled}
          required={required}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {children}
        </select>
        <ChevronDownIcon className={styles.chevron} />
      </div>
    </FieldShell>
  );
}
