import { useState } from 'react';
import { cx } from '../../internal/cx';
import { Input, type InputProps } from '../input/Input';
import touch from '../../internal/touch.module.css';
import styles from './PasswordInput.module.css';

export type PasswordInputProps = Omit<InputProps, 'type' | 'suffix'>;

/** An Input with a show/hide toggle. */
export function PasswordInput({ autoComplete = 'current-password', ...rest }: PasswordInputProps) {
  const [revealed, setRevealed] = useState(false);
  return (
    <Input
      {...rest}
      type={revealed ? 'text' : 'password'}
      autoComplete={autoComplete}
      suffix={
        <button
          type="button"
          data-slot="password-input-reveal"
          className={cx(styles.reveal, touch.target)}
          disabled={rest.disabled}
          onClick={() => setRevealed((r) => !r)}
          aria-label={revealed ? 'Hide password' : 'Show password'}
        >
          <svg viewBox="0 0 24 24" className={styles.icon} aria-hidden="true">
            {revealed ? (
              <>
                <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a18.6 18.6 0 0 1 5.06-5.94M9.9 4.24A10.94 10.94 0 0 1 12 4c7 0 11 8 11 8a18.6 18.6 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                <line x1="1" y1="1" x2="23" y2="23" />
              </>
            ) : (
              <>
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8Z" />
                <circle cx="12" cy="12" r="3" />
              </>
            )}
          </svg>
        </button>
      }
    />
  );
}
