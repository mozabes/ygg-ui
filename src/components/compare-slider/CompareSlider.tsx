import { useState, type ReactNode } from 'react';
import { cx } from '../../internal/cx';
import type { StyleWithVars } from '../../internal/overlay';
import type { PropsOf } from '../../internal/props';
import styles from './CompareSlider.module.css';

export type CompareSliderProps = PropsOf<
  'div',
  {
    /** The first picture, on the start side. It sets the size of both. */
    before: ReactNode;
    /** The second, the same size, under it. */
    after: ReactNode;
    /** Where the divider starts, from 0 to 100. */
    defaultPosition?: number;
    /** What is compared, read out: `The garden, before and after`. */
    label: string;
    /** Words on the first picture's corner. */
    beforeLabel?: string;
    /** Words on the second picture's corner. */
    afterLabel?: string;
  }
>;

/**
 * Two pictures on top of each other with a divider to drag: before and after. The divider is a native
 * slider, so arrow keys move it too. Give both pictures an `alt`.
 *
 * Parts (`data-slot`): `compare-slider`, `compare-slider-divider`, `compare-slider-label`.
 */
export function CompareSlider({ before, after, defaultPosition = 50, label, beforeLabel, afterLabel, className, style, ...rest }: CompareSliderProps) {
  const [at, setAt] = useState(defaultPosition);
  return (
    <div data-slot="compare-slider" {...rest} className={cx(styles.root, className)} style={{ '--ygg-compare-at': `${at}%`, ...style } as StyleWithVars}>
      <div className={styles.before}>
        {before}
        {beforeLabel && <span data-slot="compare-slider-label" className={styles.label}>{beforeLabel}</span>}
      </div>
      <div className={styles.after}>
        {after}
        {afterLabel && <span data-slot="compare-slider-label" className={cx(styles.label, styles.end)}>{afterLabel}</span>}
      </div>
      <input
        type="range"
        className={styles.input}
        min={0}
        max={100}
        step="any"
        value={at}
        aria-label={label}
        aria-valuetext={`${Math.round(at)}% ${beforeLabel ?? 'before'}`}
        onChange={(e) => setAt(Number(e.currentTarget.value))}
        onKeyDown={(e) => {
          // With no step the arrows would move it by a hair.
          const by = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5 }[e.key];
          if (by === undefined) return;
          e.preventDefault();
          setAt(Math.max(0, Math.min(100, at + by)));
        }}
      />
      <span data-slot="compare-slider-divider" className={styles.divider} aria-hidden="true">
        <span className={styles.knob} />
      </span>
    </div>
  );
}
