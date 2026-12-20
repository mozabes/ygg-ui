import { useState, type KeyboardEvent } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { HiddenValue } from '../../internal/HiddenValue';
import { slot } from '../../internal/slot';
import { FieldShell, fieldStyles as f, useFieldIds, type ControlSize, type FieldProps } from '../../internal/field';
import { useControllableState } from '../../hooks/useControllableState';
import { Tag } from '../tag/Tag';
import styles from './TagsInput.module.css';

export type TagsInputProps = Omit<PropsOf<'input'>, 'value' | 'defaultValue' | 'onChange' | 'size'> &
  FieldProps & {
    /** The tags (controlled). */
    value?: string[];
    /** Starting tags when uncontrolled. */
    defaultValue?: string[];
    /** Fires with the whole list when a tag is added or removed. */
    onChange?: (value: string[]) => void;
    /** Height and text size. */
    size?: ControlSize;
    /** Maximum number of tags. */
    max?: number;
    /** Return false to reject a tag. Its text stays in the field; say why with `error` (see `onReject`). */
    validate?: (tag: string) => boolean;
    /** Fires with text that wasn't added, and why. */
    onReject?: (tag: string, reason: 'duplicate' | 'invalid' | 'max') => void;
    /** Form field name. Submits one entry per tag: read them with `formData.getAll(name)`. */
    name?: string;
  };

/**
 * Type and press Enter or comma to add; Backspace on empty removes the last. Pasting a list splits it.
 * For choosing from a known list use `MultiSelect`.
 *
 * Parts (`data-slot`): `tags-input`, `tags-input-label`, `tags-input-control` (the box),
 * `tags-input-input`, `tags-input-help`, `tags-input-error`.
 */
export function TagsInput({
  value,
  defaultValue = [],
  onChange,
  label,
  helpText,
  error,
  required,
  size = 'medium',
  max,
  validate,
  onReject,
  placeholder = 'Add and press Enter…',
  disabled,
  className,
  style,
  id,
  name,
  form,
  onPaste,
  onKeyDown,
  onBlur,
  'aria-describedby': describedBy,
  'aria-invalid': invalid,
  ...rest
}: TagsInputProps) {
  const [tags, setTags] = useControllableState({ value, defaultValue, onChange });
  const [draft, setDraft] = useState('');
  const ids = useFieldIds({ id, name, helpText, error, 'aria-describedby': describedBy, 'aria-invalid': invalid });

  const add = (raw: string[]) => {
    const next = [...tags];
    const refused: string[] = [];
    for (const r of raw) {
      const t = r.trim();
      if (!t) continue;
      const reason = next.includes(t) ? 'duplicate' : validate && !validate(t) ? 'invalid' : max !== undefined && next.length >= max ? 'max' : undefined;
      if (!reason) next.push(t);
      else {
        // A duplicate is already there; anything else stays in the field to be corrected.
        if (reason !== 'duplicate') refused.push(t);
        onReject?.(t, reason);
      }
    }
    if (next.length !== tags.length) setTags(next);
    setDraft(refused.join(', '));
  };

  return (
    <FieldShell {...ids} slotName="tags-input" label={label} required={required} disabled={disabled} className={className} style={style}>
      <div data-slot={slot('tags-input', 'control')} className={cx(f.control, f[size], styles.wrapper)}>
        {tags.map((t) => (
          <Tag key={t} variant="neutral" removable={!disabled} removeLabel={`Remove ${t}`} onRemove={() => setTags(tags.filter((x) => x !== t))}>
            {t}
          </Tag>
        ))}
        <input
          {...rest}
          {...ids.controlAria}
          data-slot={slot('tags-input', 'input')}
          required={required && tags.length === 0}
          aria-label={label ? undefined : 'Add a tag'}
          className={cx(f.native, styles.input)}
          value={draft}
          placeholder={tags.length === 0 ? placeholder : undefined}
          disabled={disabled}
          onChange={(e) => {
            // Android's keyboards send no key for a comma, so it is caught in the text.
            if (e.target.value.includes(',')) add(e.target.value.split(','));
            else setDraft(e.target.value);
          }}
          onPaste={(e) => {
            onPaste?.(e);
            if (e.defaultPrevented) return;
            const text = e.clipboardData.getData('text');
            if (/[,\n]/.test(text)) {
              e.preventDefault();
              add(text.split(/[,\n]/));
            }
          }}
          onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => {
            onKeyDown?.(e);
            if (e.defaultPrevented) return;
            if (e.key === 'Enter' || e.key === ',') {
              e.preventDefault();
              add(draft.split(','));
            } else if (e.key === 'Backspace' && draft === '' && tags.length > 0) {
              setTags(tags.slice(0, -1));
            }
          }}
          onBlur={(e) => {
            add(draft.split(','));
            onBlur?.(e);
          }}
        />
      </div>
      <HiddenValue name={name} form={form} value={tags} disabled={disabled} />
    </FieldShell>
  );
}
