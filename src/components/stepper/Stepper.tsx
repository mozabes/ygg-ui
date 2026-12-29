import type { ReactNode } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { CheckIcon } from '../../internal/icons';
import { useControllableState } from '../../hooks/useControllableState';
import styles from './Stepper.module.css';

export interface StepperStep {
  label: ReactNode;
  /** A smaller line under the label. */
  description?: ReactNode;
}

export type StepperProps = PropsOf<
  'ol',
  {
    /** The steps, in order. */
    steps: StepperStep[];
    /** Index of the current step (controlled). */
    current?: number;
    /** Step at the start (0-based), uncontrolled. */
    defaultCurrent?: number;
    /** Fires with the index of the step pressed. */
    onChange?: (index: number) => void;
    /** In a row, or stacked. */
    orientation?: 'horizontal' | 'vertical';
    /** Which steps can be clicked. Default `all`, which can skip a step you validate; `completed` only goes back. */
    clickable?: 'all' | 'completed' | 'none';
  }
>;

/** Progress through numbered steps of a flow or wizard. */
export function Stepper({
  steps,
  current,
  defaultCurrent = 0,
  onChange,
  orientation = 'horizontal',
  clickable = 'all',
  className,
  ...rest
}: StepperProps) {
  const [active, setActive] = useControllableState({ value: current, defaultValue: defaultCurrent, onChange });
  return (
    <ol data-slot="stepper" {...rest} className={cx(styles.stepper, styles[orientation], className)}>
      {steps.map((step, i) => {
        const state = i < active ? 'complete' : i === active ? 'current' : 'upcoming';
        const canClick = clickable === 'all' || (clickable === 'completed' && i < active);
        return (
          <li key={i} className={cx(styles.step, styles[state])}>
            <button
              type="button"
              className={styles.marker}
              disabled={!canClick}
              aria-current={state === 'current' ? 'step' : undefined}
              aria-label={`Step ${i + 1}: ${typeof step.label === 'string' ? step.label : ''}${state === 'complete' ? ' (completed)' : state === 'current' ? ' (current)' : ''}`}
              onClick={() => setActive(i)}
            >
              {state === 'complete' ? <CheckIcon /> : i + 1}
            </button>
            <div className={styles.text}>
              <span className={styles.label}>{step.label}</span>
              {step.description && <span className={styles.description}>{step.description}</span>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
