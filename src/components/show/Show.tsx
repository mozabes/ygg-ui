import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import styles from './Show.module.css';

/** The two widths where ygg-ui's own layouts change: a phone ends at 40rem, a tablet at 60rem. */
export type Breakpoint = '40rem' | '60rem';

export type ShowProps = PropsOf<
  'div',
  {
    /** Only on screens at least this wide. */
    above?: Breakpoint;
    /** Only on screens narrower than this. */
    below?: Breakpoint;
  }
>;

/**
 * Shows its children on some screen widths only, with CSS, so nothing flashes on load. What is
 * hidden is hidden from screen readers too, but still rendered: for something heavy, or with state,
 * use `useMediaQuery` and render one. It adds no box of its own.
 */
export function Show({ above, below, className, ...rest }: ShowProps) {
  return <div data-slot="show" {...rest} className={cx(styles.show, above && styles[`above${above}`], below && styles[`below${below}`], className)} />;
}
