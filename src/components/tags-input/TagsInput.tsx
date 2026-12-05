import { useState, type KeyboardEvent } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { FieldShell, fieldStyles as f, useFieldIds, type ControlSize, type FieldProps } from '../../internal/field';
import { useControllableState } from '../../hooks/useControllableState';
import { Tag } from '../tag/Tag';
import styles from './TagsInput.module.css';

export type TagsInputProps = Omit<PropsOf<'input'>, 'value' | 'defaultValue' | 'onChange' | 'size'> &
  FieldProps & {
    value?: string[];
    defaultValue?: string[];
    onChange?: (value: string[]) => void;
    size?: ControlSize;
    /** Maximum number of tags. */
    max?: number;
    /** Return false to reject a tag (e.g. validation). */
    validate?: (tag: string) => boolean;
  };

/** Type and press Enter or comma to add; Backspace on empty removes the last. Pasting a list splits it. */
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
  placeholder = 'Add and press Enter…',
  disabled,
  className,
  style,
  id,
  ...rest
}: TagsInputProps) {
  const [tags, setTags] = useControllableState({ value, defaultValue, onChange });
  const [draft, setDraft] = useState('');
  const ids = useFieldIds({ id, helpText, error });

  const add = (raw: string[]) => {
    const next = [...tags];
    for (const r of raw) {
      const t = r.trim();
      if (!t || next.includes(t) || (validate && !validate(t)) || (max !== undefined && next.length >= max)) continue;
      next.push(t);
    }
    if (next.length !== tags.length) setTags(next);
    setDraft('');
  };

  return (
    <FieldShell {...ids} label={label} required={required} error={error} disabled={disabled} className={className} style={style}>
      <div className={cx(f.control, f[size], styles.wrapper)}>
        {tags.map((t) => (
          <Tag key={t} variant="neutral" removable removeLabel={`Remove ${t}`} onRemove={() => setTags(tags.filter((x) => x !== t))}>
            {t}
          </Tag>
        ))}
        <input
          {...rest}
          {...ids.controlAria}
          aria-label={label ? undefined : 'Add a tag'}
          className={cx(f.native, styles.input)}
          value={draft}
          placeholder={tags.length === 0 ? placeholder : undefined}
          disabled={disabled}
          onChange={(e) => setDraft(e.target.value)}
          onPaste={(e) => {
            const text = e.clipboardData.getData('text');
            if (/[,\n]/.test(text)) {
              e.preventDefault();
              add(text.split(/[,\n]/));
            }
          }}
          onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => {
            if (e.key === 'Enter' || e.key === ',') {
              e.preventDefault();
              add([draft]);
            } else if (e.key === 'Backspace' && draft === '' && tags.length > 0) {
              setTags(tags.slice(0, -1));
            }
          }}
          onBlur={() => add([draft])}
        />
      </div>
    </FieldShell>
  );
}
