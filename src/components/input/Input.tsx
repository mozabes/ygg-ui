import { useRef, useState, type ReactNode } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { mergeRefs } from '../../internal/refs';
import { CloseIcon } from '../../internal/icons';
import { FieldShell, fieldStyles as f, useFieldIds, type ControlSize, type FieldProps } from '../../internal/field';

export type InputSize = ControlSize;

export type InputProps = PropsOf<
  'input',
  FieldProps & {
    size?: InputSize;
    /** Show a clear button while there's a value. */
    clearable?: boolean;
    prefix?: ReactNode;
    suffix?: ReactNode;
    /** Alias of `readOnly`. */
    readonly?: boolean;
  }
>;

/** Text-like `<input>`. `ref` and native props go to the input; className/style to the field. */
export function Input({
  label,
  helpText,
  error,
  required,
  size = 'medium',
  clearable = false,
  prefix,
  suffix,
  readonly,
  readOnly = readonly,
  disabled,
  className,
  style,
  ref,
  value,
  defaultValue,
  onChange,
  id,
  'aria-describedby': describedBy,
  'aria-invalid': invalid,
  ...rest
}: InputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const ids = useFieldIds({ id, helpText, error, 'aria-describedby': describedBy, 'aria-invalid': invalid });
  const [uncontrolledHasValue, setHasValue] = useState(Boolean(defaultValue));
  const hasValue = value !== undefined ? String(value) !== '' : uncontrolledHasValue;

  const clear = () => {
    const el = inputRef.current;
    if (!el) return;
    // Set through the native setter so React sees a real change event.
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(el, '');
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.focus();
  };

  return (
    <FieldShell {...ids} label={label} required={required} error={error} disabled={disabled} className={className} style={style}>
      <div className={cx(f.control, f[size])}>
        {prefix && <span className={f.affix}>{prefix}</span>}
        <input
          {...rest}
          {...ids.controlAria}
          ref={mergeRefs(ref, inputRef)}
          className={f.native}
          value={value}
          defaultValue={defaultValue}
          disabled={disabled}
          readOnly={readOnly}
          required={required}
          onChange={(e) => {
            setHasValue(e.currentTarget.value !== '');
            onChange?.(e);
          }}
        />
        {clearable && hasValue && !disabled && !readOnly && (
          <button type="button" className={f.iconButton} onClick={clear} tabIndex={-1} aria-label="Clear">
            <CloseIcon />
          </button>
        )}
        {suffix && <span className={f.affix}>{suffix}</span>}
      </div>
    </FieldShell>
  );
}
