import { useState, type KeyboardEvent, type MouseEvent } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import type { StyleWithVars } from '../../internal/overlay';
import { useControllableState } from '../../hooks/useControllableState';
import styles from './Rating.module.css';

export type RatingSize = 'small' | 'medium' | 'large';

export type RatingProps = PropsOf<
  'div',
  {
    /** Stars filled (controlled). Use with `onChange`. */
    value?: number;
    /** Stars filled at the start, uncontrolled. */
    defaultValue?: number;
    /** Number of stars. */
    max?: number;
    size?: RatingSize;
    /** Show a score nobody can change. */
    readonly?: boolean;
    disabled?: boolean;
    /** Allow half steps. Clicking resolves to the nearer half off the pointer's x. */
    allowHalf?: boolean;
    /** Visible text after the stars. */
    label?: string;
    /** Clicking the current value emits 0 (clears the rating). */
    onChange?: (value: number) => void;
  }
>;

const STAR = '12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2';

/**
 * Stars. Arrow keys step by one (or a half), Home/End clear or max it. Assistive tech sees one slider
 * ("Rating, 3.5 of 5 stars"); with `readonly`, one named image and no tab stop.
 */
export function Rating({
  value,
  defaultValue = 0,
  max = 5,
  size = 'medium',
  readonly = false,
  disabled = false,
  allowHalf = false,
  label,
  onChange,
  className,
  ...rest
}: RatingProps) {
  const [current, setCurrent] = useControllableState({ value, defaultValue, onChange });
  const [hover, setHover] = useState<number | null>(null);
  const interactive = !readonly && !disabled;
  const step = allowHalf ? 0.5 : 1;
  const shown = hover ?? current;

  const at = (e: MouseEvent<HTMLElement>, star: number) => {
    if (!allowHalf) return star;
    const r = e.currentTarget.getBoundingClientRect();
    return e.clientX - r.left < r.width / 2 ? star - 0.5 : star;
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (!interactive) return;
    const next =
      e.key === 'ArrowRight' || e.key === 'ArrowUp' ? Math.min(max, current + step)
      : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? Math.max(0, current - step)
      : e.key === 'Home' ? 0
      : e.key === 'End' ? max
      : null;
    if (next === null) return;
    e.preventDefault();
    setCurrent(next);
  };

  // One slider, not a button per star: a screen reader hears "Rating, 3.5 of 5 stars" once, half
  // stars included, instead of a row of toggles. The stars take pointer input only.
  return (
    <div
      {...(readonly
        ? // Display only: one picture with a name, and no tab stop.
          { role: 'img', 'aria-label': `Rating: ${current} of ${max} star${max === 1 ? '' : 's'}` }
        : {
            role: 'slider',
            'aria-label': 'Rating',
            'aria-valuemin': 0,
            'aria-valuemax': max,
            'aria-valuenow': current,
            'aria-valuetext': `${current} of ${max} star${max === 1 ? '' : 's'}`,
            'aria-disabled': disabled || undefined,
            tabIndex: disabled ? undefined : 0,
          })}
      data-slot="rating"
      {...rest}
      className={cx(styles.rating, styles[size], disabled && styles.disabled, readonly && styles.readonly, className)}
      onKeyDown={onKeyDown}
      onMouseLeave={() => setHover(null)}
    >
      {Array.from({ length: max }, (_, i) => i + 1).map((star) => {
        const fill = Math.max(0, Math.min(1, shown - (star - 1)));
        return (
          <span
            key={star}
            aria-hidden="true"
            data-star={star}
            className={cx(styles.star, hover !== null && styles.hovering)}
            style={{ '--ygg-star-fill': `${fill * 100}%` } as StyleWithVars}
            onClick={interactive ? (e) => {
              const v = at(e, star);
              setCurrent(v === current ? 0 : v);
            } : undefined}
            onMouseMove={interactive ? (e) => setHover(at(e, star)) : undefined}
          >
            <svg viewBox="0 0 24 24" className={styles.svg} aria-hidden="true">
              <polygon points={STAR} className={styles.empty} />
            </svg>
            <svg viewBox="0 0 24 24" className={cx(styles.svg, styles.filled)} aria-hidden="true">
              <polygon points={STAR} />
            </svg>
          </span>
        );
      })}
      {label && <span className={styles.label}>{label}</span>}
    </div>
  );
}
