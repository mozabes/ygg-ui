import { useLayoutEffect, useRef } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { mergeRefs } from '../../internal/refs';
import { slot } from '../../internal/slot';
import { FieldShell, fieldStyles as f, useFieldIds, type ControlSize, type FieldProps } from '../../internal/field';
import styles from './Textarea.module.css';

export type TextareaSize = ControlSize;
export type TextareaResize = 'none' | 'vertical' | 'horizontal' | 'both' | 'auto';

export type TextareaProps = PropsOf<
  'textarea',
  FieldProps & {
    /** Padding and text size. */
    size?: TextareaSize;
    /** `auto` grows with the content. */
    resize?: TextareaResize;
    /** Alias of `readOnly`. */
    readonly?: boolean;
    /** Show "n / maxLength" under the field when `maxLength` is set. */
    showCount?: boolean;
  }
>;

/**
 * Multi-line text field with label, help, error and optional character count.
 *
 * Parts (`data-slot`): `textarea`, `textarea-label`, `textarea-control` (the box), `textarea-input`
 * (the `<textarea>`), `textarea-help`, `textarea-error`.
 */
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
  const ids = useFieldIds({ id, name: rest.name, helpText, error, 'aria-describedby': describedBy, 'aria-invalid': invalid });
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
    <FieldShell {...ids} slotName="textarea" label={label} required={required} disabled={disabled} className={className} style={style}>
      <div data-slot={slot('textarea', 'control')} className={cx(f.control, f[size], styles.control)}>
        <textarea
          {...rest}
          {...ids.controlAria}
          data-slot={slot('textarea', 'input')}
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
