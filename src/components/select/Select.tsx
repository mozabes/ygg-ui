import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { ChevronDownIcon } from '../../internal/icons';
import { FieldShell, fieldStyles as f, useFieldIds, type ControlSize, type FieldProps } from '../../internal/field';
import { slot } from '../../internal/slot';
import styles from './Select.module.css';

export type SelectSize = ControlSize;

export type SelectProps = PropsOf<
  'select',
  FieldProps & {
    /** Height and text size. */
    size?: SelectSize;
    /** Disabled first option shown while nothing is chosen. */
    placeholder?: string;
    /** `field` looks like an Input. `button` is a compact, Button-style trigger for toolbars and headers. */
    variant?: 'field' | 'button';
    /** Size to the content instead of filling the row. */
    inline?: boolean;
  }
>;

/**
 * A native `<select>`; children are `<option>` / `<optgroup>`. Where the browser supports
 * `appearance: base-select` (Chrome 135+, Safari 27+) and the pointer is fine, the open list is
 * drawn from the theme tokens too; elsewhere (touch, Firefox) it is the OS picker, which is the
 * right thing on a phone. Option children must be plain text.
 *
 * Parts (`data-slot`): `select` (the wrapper), `select-label`, `select-control` (the box),
 * `select-input` (the `<select>`), `select-icon`, `select-help`, `select-error`.
 */
export function Select({
  label,
  helpText,
  error,
  required,
  size = 'medium',
  variant = 'field',
  inline = false,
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
  const ids = useFieldIds({ id, name: rest.name, helpText, error, 'aria-describedby': describedBy, 'aria-invalid': invalid });
  return (
    <FieldShell {...ids} slotName="select" label={label} required={required} disabled={disabled} className={cx(inline && styles.inline, className)} style={style}>
      <div data-slot={slot('select', 'control')} className={cx(f.control, f[size], styles.control, styles[size], variant === 'button' && styles.button)}>
        <select
          {...rest}
          {...ids.controlAria}
          data-slot={slot('select', 'input')}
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
        <ChevronDownIcon data-slot={slot('select', 'icon')} className={styles.chevron} />
      </div>
    </FieldShell>
  );
}
