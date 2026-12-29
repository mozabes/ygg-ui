import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import styles from './Spinner.module.css';

export type SpinnerProps = PropsOf<
  'span',
  {
    /** Accessible name. */
    label?: string;
  }
>;

/** Sized by `font-size`: the spinner is 1em square. */
export function Spinner({ label = 'Loading', className, ...rest }: SpinnerProps) {
  return <span role="progressbar" aria-label={label} data-slot="spinner" {...rest} className={cx(styles.spinner, className)} />;
}
