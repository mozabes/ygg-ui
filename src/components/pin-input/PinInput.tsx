import { useRef, type ClipboardEvent, type KeyboardEvent } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { HiddenValue } from '../../internal/HiddenValue';
import { useControllableState } from '../../hooks/useControllableState';
import styles from './PinInput.module.css';

export type PinInputProps = Omit<PropsOf<'div'>, 'onChange' | 'defaultValue'> & {
  /** Number of boxes. */
  length?: number;
  /** The code (controlled). Use with `onChange`. A box left empty before a filled one is a space. */
  value?: string;
  /** Starting code, uncontrolled. */
  defaultValue?: string;
  disabled?: boolean;
  /** Mark the boxes invalid. Say why in text next to them. */
  error?: boolean;
  /** Submit the code with a form under this name. */
  name?: string;
  /** Digits only (numeric keypad on phones) instead of letters and digits. */
  numeric?: boolean;
  /** Hide the characters, like a password. */
  mask?: boolean;
  /** Fires on every change. */
  onChange?: (value: string) => void;
  /** Fires when the last empty box is filled. */
  onComplete?: (value: string) => void;
};

/**
 * One box per character. Typing advances, Backspace goes back, arrows move, paste and the phone's
 * one-time-code suggestion fill all. Name it with `aria-label` or `aria-labelledby`.
 *
 * Parts, for styling: `pin-input-box`.
 */
export function PinInput({
  length = 6,
  value,
  defaultValue = '',
  disabled = false,
  error = false,
  numeric = false,
  mask = false,
  name,
  onChange,
  onComplete,
  className,
  ...rest
}: PinInputProps) {
  const [code, setCode] = useControllableState({ value, defaultValue, onChange });
  const boxes = useRef<(HTMLInputElement | null)[]>([]);
  const allowed = numeric ? /[^0-9]/g : /[^a-zA-Z0-9]/g;
  const chars = Array.from({ length }, (_, i) => (code[i] ?? '').trim());

  const commit = (next: string) => {
    setCode(next);
    if (next.length === length && !next.includes(' ')) onComplete?.(next);
  };
  const setAt = (i: number, ch: string) => {
    const arr = chars.slice();
    arr[i] = ch;
    // A space holds an empty box's place, so clearing one doesn't shift the rest along.
    commit(arr.map((c) => c || ' ').join('').trimEnd());
    if (ch && i < length - 1) boxes.current[i + 1]?.focus();
  };

  const fill = (text: string) => {
    commit(text.slice(0, length));
    boxes.current[Math.min(text.length, length - 1)]?.focus();
  };

  return (
    <div role="group" data-slot="pin-input" {...rest} className={cx(styles.group, className)}>
      {chars.map((ch, i) => (
        <input
          key={i}
          ref={(el) => {
            boxes.current[i] = el;
          }}
          data-slot="pin-input-box"
          className={cx(styles.box, error && styles.error)}
          type={mask ? 'password' : 'text'}
          inputMode={numeric ? 'numeric' : 'text'}
          autoComplete={i === 0 ? 'one-time-code' : 'off'}
          // The browser fills a one-time code into the first box in one go.
          maxLength={i === 0 ? length : 1}
          value={ch}
          disabled={disabled}
          aria-label={`Character ${i + 1} of ${length}`}
          aria-invalid={error || undefined}
          onFocus={(e) => e.currentTarget.select()}
          onChange={(e) => {
            const typed = e.target.value.replace(allowed, '');
            if (typed.length > 2) fill(typed);
            else setAt(i, typed.slice(-1));
          }}
          onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => {
            if (e.key === 'Backspace' && !ch && i > 0) boxes.current[i - 1]?.focus();
            else if (e.key === 'ArrowLeft' && i > 0) boxes.current[i - 1]?.focus();
            else if (e.key === 'ArrowRight' && i < length - 1) boxes.current[i + 1]?.focus();
          }}
          onPaste={(e: ClipboardEvent<HTMLInputElement>) => {
            e.preventDefault();
            fill(e.clipboardData.getData('text').replace(allowed, ''));
          }}
        />
      ))}
      <HiddenValue name={name} value={code} disabled={disabled} />
    </div>
  );
}
