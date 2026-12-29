import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { useControllableState } from '../../hooks/useControllableState';
import styles from './Toggle.module.css';

export type ToggleSize = 'small' | 'medium' | 'large';
/** Colour of the pressed state. */
export type ToggleTone = 'primary' | 'success' | 'warning' | 'danger' | 'neutral';

export type ToggleProps = PropsOf<
  'button',
  {
    /** Whether it is on (controlled). Use with `onPressedChange`. */
    pressed?: boolean;
    /** On at the start, uncontrolled. */
    defaultPressed?: boolean;
    /** Fires with the new state. */
    onPressedChange?: (pressed: boolean) => void;
    size?: ToggleSize;
    /** Colour when pressed. Default `primary`. */
    tone?: ToggleTone;
  }
>;

/** A two-state button (aria-pressed). */
export function Toggle({ pressed, defaultPressed = false, onPressedChange, size = 'medium', tone = 'primary', disabled, className, onClick, ...rest }: ToggleProps) {
  const [on, setOn] = useControllableState({ value: pressed, defaultValue: defaultPressed, onChange: onPressedChange });
  return (
    <button
      type="button"
      data-slot="toggle"
      {...rest}
      className={cx(styles.toggle, styles[size], styles[tone], on && styles.pressed, disabled && styles.disabled, className)}
      aria-pressed={on}
      disabled={disabled}
      onClick={(e) => {
        setOn(!on);
        onClick?.(e);
      }}
    />
  );
}
