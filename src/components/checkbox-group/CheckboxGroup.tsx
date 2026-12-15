import type { ReactNode } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { useControllableState } from '../../hooks/useControllableState';
import { Checkbox } from '../checkbox/Checkbox';
import styles from '../radio-group/RadioGroup.module.css';

export type CheckboxGroupSize = 'small' | 'medium' | 'large';

export interface CheckboxGroupOption {
  value: string;
  label: ReactNode;
  /** A smaller line under the label. */
  helpText?: ReactNode;
  disabled?: boolean;
}

export type CheckboxGroupProps = PropsOf<
  'div',
  {
    /** Form name: each ticked box submits its value under it. */
    name?: string;
    /** Ticked values (controlled). Use with `onChange`. */
    value?: string[];
    /** Values ticked at the start, uncontrolled. */
    defaultValue?: string[];
    /** The boxes, in order. */
    options: CheckboxGroupOption[];
    size?: CheckboxGroupSize;
    disabled?: boolean;
    /** Accessible name only, not shown. Wrap the group in a `Fieldset` for a visible one. */
    label?: string;
    /** Stacked, or in a row that wraps. */
    orientation?: 'vertical' | 'horizontal';
    /** Fires with every ticked value. */
    onChange?: (value: string[]) => void;
  }
>;

/** Several related checkboxes from a list of options (multiple choice). */
export function CheckboxGroup({
  name,
  value,
  defaultValue = [],
  options,
  size = 'medium',
  disabled = false,
  label,
  orientation = 'vertical',
  onChange,
  className,
  ...rest
}: CheckboxGroupProps) {
  const [current, setCurrent] = useControllableState({ value, defaultValue, onChange });
  const toggle = (v: string) => setCurrent(current.includes(v) ? current.filter((x) => x !== v) : [...current, v]);
  return (
    <div role="group" data-slot="checkbox-group" aria-label={label} {...rest} className={cx(styles.group, styles[orientation], className)}>
      {options.map((o) => (
        <Checkbox
          key={o.value}
          name={name}
          value={o.value}
          label={o.label}
          helpText={o.helpText}
          size={size}
          checked={current.includes(o.value)}
          disabled={disabled || o.disabled}
          onChange={() => toggle(o.value)}
        />
      ))}
    </div>
  );
}
