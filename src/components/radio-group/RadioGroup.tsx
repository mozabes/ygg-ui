import { useId, type ReactNode } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { useControllableState } from '../../hooks/useControllableState';
import { Radio } from '../radio/Radio';
import styles from './RadioGroup.module.css';

export type RadioGroupSize = 'small' | 'medium' | 'large';

export interface RadioGroupOption {
  value: string;
  label: ReactNode;
  /** A smaller line under the label. */
  helpText?: ReactNode;
  disabled?: boolean;
}

export type RadioGroupProps = PropsOf<
  'div',
  {
    /** Shared `name` for the radios; generated if omitted. */
    name?: string;
    /** The chosen option (controlled). Use with `onChange`. */
    value?: string;
    /** The option chosen at the start, uncontrolled. */
    defaultValue?: string;
    /** The choices, in order. */
    options: RadioGroupOption[];
    size?: RadioGroupSize;
    disabled?: boolean;
    /** Accessible name only, not shown. Wrap the group in a `Fieldset` for a visible one. */
    label?: string;
    /** Stacked, or in a row that wraps. */
    orientation?: 'vertical' | 'horizontal';
    /** Fires with the chosen `value`. */
    onChange?: (value: string) => void;
  }
>;

/** Native radios, so arrow keys move the selection within the group. */
export function RadioGroup({
  name,
  value,
  defaultValue = '',
  options,
  size = 'medium',
  disabled = false,
  label,
  orientation = 'vertical',
  onChange,
  className,
  ...rest
}: RadioGroupProps) {
  const [current, setCurrent] = useControllableState({ value, defaultValue, onChange });
  const generated = useId();
  return (
    <div role="radiogroup" aria-label={label} data-slot="radio-group" {...rest} className={cx(styles.group, styles[orientation], className)}>
      {options.map((o) => (
        <Radio
          key={o.value}
          name={name ?? generated}
          value={o.value}
          label={o.label}
          helpText={o.helpText}
          size={size}
          checked={current === o.value}
          disabled={disabled || o.disabled}
          onChange={() => setCurrent(o.value)}
        />
      ))}
    </div>
  );
}
