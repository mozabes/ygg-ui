import { useRef, type ClipboardEvent, type KeyboardEvent } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { useControllableState } from '../../hooks/useControllableState';
import styles from './PinInput.module.css';

export type PinInputProps = Omit<PropsOf<'div'>, 'onChange' | 'defaultValue'> & {
  length?: number;
  value?: string;
  defaultValue?: string;
  disabled?: boolean;
  error?: boolean;
  /** Digits only (numeric keypad on phones) instead of letters and digits. */
  numeric?: boolean;
  /** Hide the characters, like a password. */
  mask?: boolean;
  onChange?: (value: string) => void;
  onComplete?: (value: string) => void;
};

/** One box per character. Typing advances, Backspace goes back, arrows move, paste fills all. */
export function PinInput({
  length = 6,
  value,
  defaultValue = '',
  disabled = false,
  error = false,
  numeric = false,
  mask = false,
  onChange,
  onComplete,
  className,
  ...rest
}: PinInputProps) {
  const [code, setCode] = useControllableState({ value, defaultValue, onChange });
  const boxes = useRef<(HTMLInputElement | null)[]>([]);
  const allowed = numeric ? /[^0-9]/g : /[^a-zA-Z0-9]/g;
  const chars = Array.from({ length }, (_, i) => code[i] ?? '');

  const commit = (next: string) => {
    setCode(next);
    if (next.length === length && !next.includes(' ')) onComplete?.(next);
  };
  const setAt = (i: number, ch: string) => {
    const arr = chars.slice();
    arr[i] = ch;
    commit(arr.join('').trimEnd().slice(0, length));
    if (ch && i < length - 1) boxes.current[i + 1]?.focus();
  };

  return (
    <div role="group" {...rest} className={cx(styles.group, className)}>
      {chars.map((ch, i) => (
        <input
          key={i}
          ref={(el) => {
            boxes.current[i] = el;
          }}
          className={cx(styles.box, error && styles.error)}
          type={mask ? 'password' : 'text'}
          inputMode={numeric ? 'numeric' : 'text'}
          autoComplete={i === 0 ? 'one-time-code' : 'off'}
          maxLength={1}
          value={ch}
          disabled={disabled}
          aria-label={`Character ${i + 1} of ${length}`}
          aria-invalid={error || undefined}
          onFocus={(e) => e.currentTarget.select()}
          onChange={(e) => setAt(i, e.target.value.replace(allowed, '').slice(-1))}
          onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => {
            if (e.key === 'Backspace' && !ch && i > 0) boxes.current[i - 1]?.focus();
            else if (e.key === 'ArrowLeft' && i > 0) boxes.current[i - 1]?.focus();
            else if (e.key === 'ArrowRight' && i < length - 1) boxes.current[i + 1]?.focus();
          }}
          onPaste={(e: ClipboardEvent<HTMLInputElement>) => {
            e.preventDefault();
            const pasted = e.clipboardData.getData('text').replace(allowed, '').slice(0, length);
            commit(pasted);
            boxes.current[Math.min(pasted.length, length - 1)]?.focus();
          }}
        />
      ))}
    </div>
  );
}
