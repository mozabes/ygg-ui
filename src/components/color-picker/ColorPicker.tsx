import { useState } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { FieldShell, fieldStyles as f, useFieldIds, type FieldProps } from '../../internal/field';
import { useControllableState } from '../../hooks/useControllableState';
import styles from './ColorPicker.module.css';

const DEFAULT_SWATCHES = [
  '#ef4444', '#f97316', '#eab308', '#22c55e', '#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899',
  '#ffffff', '#d1d5db', '#6b7280', '#374151', '#1f2937', '#111827', '#000000', '#dc2626',
];

const isHex = (v: string) => /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v);

export type ColorPickerProps = Omit<PropsOf<'div'>, 'onChange' | 'defaultValue'> &
  Omit<FieldProps, 'required'> & {
    /** Hex colour. */
    value?: string;
    /** Starting colour, uncontrolled. */
    defaultValue?: string;
    /** Hex colours offered as buttons. */
    swatches?: string[];
    disabled?: boolean;
    /** Fires with the hex colour. */
    onChange?: (value: string) => void;
  };

/** Swatches, a hex field, and the system colour picker for anything else. */
export function ColorPicker({
  value,
  defaultValue = '#3b82f6',
  swatches = DEFAULT_SWATCHES,
  label,
  helpText,
  error,
  disabled = false,
  onChange,
  className,
  style,
  id,
  ...rest
}: ColorPickerProps) {
  const [color, setColor] = useControllableState({ value, defaultValue, onChange });
  const [draft, setDraft] = useState<string | null>(null);
  const ids = useFieldIds({ id, helpText, error });

  return (
    <FieldShell {...ids} slotName="color-picker" label={label} disabled={disabled} className={className} style={style}>
      <div {...rest} className={styles.picker}>
        <div className={styles.swatches} role="group" aria-label="Swatches">
          {swatches.map((c) => (
            <button
              key={c}
              type="button"
              className={cx(styles.swatch, c.toLowerCase() === color.toLowerCase() && styles.selected)}
              style={{ backgroundColor: c, color: c }}
              disabled={disabled}
              aria-label={c}
              aria-pressed={c.toLowerCase() === color.toLowerCase()}
              onClick={() => {
                setDraft(null);
                setColor(c);
              }}
            />
          ))}
        </div>
        <div className={styles.row}>
          <label className={styles.native} style={{ backgroundColor: color }}>
            <input
              type="color"
              value={isHex(color) && color.length === 7 ? color : '#000000'}
              disabled={disabled}
              aria-label="Pick a colour"
              onChange={(e) => {
                setDraft(null);
                setColor(e.currentTarget.value);
              }}
            />
          </label>
          <div className={cx(f.control, f.small, styles.hex)}>
            <input
              {...ids.controlAria}
              // Without a visible label the field still needs a name.
              aria-label={label ? undefined : 'Hex colour'}
              className={f.native}
              value={draft ?? color}
              disabled={disabled}
              spellCheck={false}
              maxLength={7}
              onChange={(e) => {
                const raw = e.currentTarget.value;
                setDraft(raw);
                const v = raw.startsWith('#') ? raw : `#${raw}`;
                if (isHex(v)) setColor(v);
              }}
              onBlur={() => setDraft(null)}
            />
          </div>
        </div>
      </div>
    </FieldShell>
  );
}
