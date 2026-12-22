import { useLayoutEffect, useRef, useState } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { useControllableState } from '../../hooks/useControllableState';
import styles from './EditableText.module.css';

export type EditableTextProps = PropsOf<
  'span',
  {
    /** The text (controlled). */
    value?: string;
    /** Text at first, when uncontrolled. */
    defaultValue?: string;
    /** Fires with the new text when an edit is saved, not on every key. */
    onChange?: (value: string) => void;
    /** What it is, read out: `Team name`. */
    label: string;
    /** Shown while it is empty. */
    placeholder?: string;
    /** Emptying it goes back to what was there. */
    required?: boolean;
    /** Plain text, not editable. */
    disabled?: boolean;
    /** Longest text, in characters. */
    maxLength?: number;
  }
>;

/**
 * Text you edit where it stands: a title, a name. Press it to edit; Enter or leaving saves, Escape
 * goes back. It takes the font around it, so it can sit in a `Heading`. In a `Table`, use `EditableCell`.
 *
 * Parts (`data-slot`): `editable-text`, `editable-text-button`, `editable-text-input`.
 */
export function EditableText({ value, defaultValue = '', onChange, label, placeholder = 'Add text', required = false, disabled = false, maxLength, className, ...rest }: EditableTextProps) {
  const [text, setText] = useControllableState({ value, defaultValue, onChange });
  const [draft, setDraft] = useState<string | null>(null);
  const button = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  /** The edit ended from the keyboard, so the focus goes back where it was. */
  const back = useRef(false);
  const editing = draft !== null;

  useLayoutEffect(() => {
    if (editing) input.current?.select();
    else if (back.current) button.current?.focus();
    back.current = false;
  }, [editing]);

  const end = (save: boolean, keyboard = false) => {
    // Enter ends it, and then the input's leaving the page is a blur.
    if (draft === null) return;
    back.current = keyboard;
    const next = draft.trim();
    if (save && (next || !required)) setText(next);
    setDraft(null);
  };

  return (
    <span data-slot="editable-text" {...rest} className={cx(styles.root, className)}>
      {disabled ? (
        text || <span className={styles.empty}>{placeholder}</span>
      ) : editing ? (
        // The hidden copy sets the width, so the input grows with what is typed.
        <span className={styles.sizer} data-text={draft || placeholder}>
          <input
            ref={input}
            data-slot="editable-text-input"
            className={styles.input}
            aria-label={label}
            size={1}
            value={draft}
            placeholder={placeholder}
            maxLength={maxLength}
            onChange={(e) => setDraft(e.currentTarget.value)}
            onBlur={() => end(true)}
            onKeyDown={(e) => {
              if (e.key !== 'Enter' && e.key !== 'Escape') return;
              // Not also a submit, or the closing of a dialog around it.
              e.preventDefault();
              e.stopPropagation();
              end(e.key === 'Enter', true);
            }}
          />
        </span>
      ) : (
        <button ref={button} type="button" data-slot="editable-text-button" className={cx(styles.button, !text && styles.empty)} aria-label={`${label}: ${text || 'empty'}. Edit`} onClick={() => setDraft(text)}>
          {text || placeholder}
        </button>
      )}
    </span>
  );
}
