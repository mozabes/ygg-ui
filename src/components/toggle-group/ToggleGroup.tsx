import type { ReactNode } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { useRovingFocus } from '../../internal/roving';
import { useControllableState } from '../../hooks/useControllableState';
import { Toggle, type ToggleTone } from '../toggle/Toggle';
import styles from './ToggleGroup.module.css';

export type ToggleGroupSize = 'small' | 'medium' | 'large';

export interface ToggleGroupOption {
  value: string;
  label: ReactNode;
  disabled?: boolean;
  /** Colour when pressed, e.g. `success` for "Going", `danger` for "Can't go". Default `primary`. */
  tone?: ToggleTone;
}

type Base = Omit<PropsOf<'div'>, 'onChange' | 'defaultValue'> & {
  /** The buttons, in order. */
  options: ToggleGroupOption[];
  size?: ToggleGroupSize;
  /** Stretch the options to fill the row, equal widths. */
  fill?: boolean;
};

export type ToggleGroupProps =
  | (Base & {
    /** One choice, or any number of them. */
    type?: 'single';
    /** What is pressed (controlled). Use with `onChange`. */
    value?: string;
    /** What is pressed at the start, uncontrolled. */
    defaultValue?: string;
    /** Fires with what is pressed now. */
    onChange?: (value: string) => void;
  })
  | (Base & {
    /** One choice, or any number of them. */
    type: 'multiple';
    /** What is pressed (controlled). Use with `onChange`. */
    value?: string[];
    /** What is pressed at the start, uncontrolled. */
    defaultValue?: string[];
    /** Fires with what is pressed now. */
    onChange?: (value: string[]) => void;
  });

/**
 * Segmented control: `single` acts like radios, `multiple` like checkboxes. Arrow keys move. In
 * `single` mode `value=''` selects nothing, and a user can't deselect.
 */
export function ToggleGroup(props: ToggleGroupProps) {
  const { options, size = 'medium', fill = false, type, value, defaultValue, onChange, className, ...rest } = props;
  const multiple = type === 'multiple';
  const [current, setCurrent] = useControllableState<string | string[]>({
    value,
    defaultValue: defaultValue ?? (multiple ? [] : ''),
    onChange: onChange as ((v: string | string[]) => void) | undefined,
  });
  const roving = useRovingFocus({ itemSelector: 'button', orientation: 'horizontal', rovingTabIndex: true });
  const list = Array.isArray(current) ? current : [current];

  const toggle = (v: string) => {
    if (multiple) setCurrent(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
    else setCurrent(v);
  };

  return (
    <div role="group" data-slot="toggle-group" {...rest} className={cx(styles.group, fill && styles.fill, className)} onKeyDown={roving}>
      {options.map((o, i) => (
        <Toggle
          key={o.value}
          size={size}
          tone={o.tone}
          disabled={o.disabled}
          tabIndex={list.includes(o.value) || (list.length === 0 && i === 0) ? 0 : -1}
          pressed={list.includes(o.value)}
          onPressedChange={() => toggle(o.value)}
        >
          {o.label}
        </Toggle>
      ))}
    </div>
  );
}
