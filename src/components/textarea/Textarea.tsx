import { useLayoutEffect, useRef } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { mergeRefs } from '../../internal/refs';
import { FieldShell, fieldStyles as f, useFieldIds, type ControlSize, type FieldProps } from '../../internal/field';
import styles from './Textarea.module.css';

export type TextareaSize = ControlSize;
export type TextareaResize = 'none' | 'vertical' | 'horizontal' | 'both' | 'auto';

export type TextareaProps = PropsOf<
  'textarea',
  FieldProps & {
    size?: TextareaSize;
    /** `auto` grows with the content. */
    resize?: TextareaResize;
    /** Alias of `readOnly`. */
    readonly?: boolean;
    /** Show "n / maxLength" under the field when `maxLength` is set. */
    showCount?: boolean;
  }
>;

/** Multi-line text field with label, help, error and optional character count. */
export function Textarea({
  label,
  helpText,
  error,
  required,
  size = 'medium',
  resize = 'vertical',
  readonly,
  readOnly = readonly,
  showCount = false,
  disabled,
  rows = 4,
  className,
  style,
  ref,
  id,
  value,
  maxLength,
  onInput,
  'aria-describedby': describedBy,
  'aria-invalid': invalid,
  ...rest
}: TextareaProps) {
  const el = useRef<HTMLTextAreaElement>(null);
  const ids = useFieldIds({ id, helpText, error, 'aria-describedby': describedBy, 'aria-invalid': invalid });
  const countRef = useRef<HTMLSpanElement>(null);

  const sync = () => {
    const t = el.current;
    if (!t) return;
    if (resize === 'auto') {
      t.style.height = 'auto';
      t.style.height = `${t.scrollHeight}px`;
    }
    if (countRef.current && maxLength) countRef.current.textContent = `${t.value.length} / ${maxLength}`;
  };
  useLayoutEffect(sync);

  return (
    <FieldShell {...ids} label={label} required={required} error={error} disabled={disabled} className={className} style={style}>
      <div className={cx(f.control, f[size], styles.control)}>
        <textarea
          {...rest}
          {...ids.controlAria}
          ref={mergeRefs(ref, el)}
          className={cx(f.native, styles.textarea, styles[resize])}
          rows={rows}
          value={value}
          maxLength={maxLength}
          disabled={disabled}
          readOnly={readOnly}
          required={required}
          onInput={(e) => {
            sync();
            onInput?.(e);
          }}
        />
      </div>
      {showCount && maxLength !== undefined && <span ref={countRef} className={styles.count} aria-live="polite" />}
    </FieldShell>
  );
}
