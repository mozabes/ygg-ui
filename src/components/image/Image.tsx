import { useRef, useState, type ReactNode } from 'react';
import { useDarkScheme } from '../../internal/colorScheme';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import styles from './Image.module.css';

export type ImageProps = PropsOf<
  'img',
  {
    /** Width:height, e.g. 16 / 9. Reserves space before load so the page doesn't jump. */
    ratio?: number;
    /** Fill the frame and crop (`cover`), or show all of it (`contain`). */
    fit?: 'cover' | 'contain';
    /** Shown if the image fails to load. */
    fallback?: ReactNode;
    /** Rounded corners. */
    rounded?: boolean;
    /** A version for dark themes (a logo drawn for a dark background). Used whenever the image sits in a dark colour scheme. */
    darkSrc?: string;
  }
>;

/**
 * An `<img>` that lazy-loads, fades in, and shows a fallback on error. Native props go to the img.
 * With `darkSrc` it swaps to that file under a dark theme (read from the computed `color-scheme`, so
 * any theme and a themed subtree both work) and back when the theme changes.
 */
export function Image({ ratio, fit = 'cover', fallback, rounded = false, darkSrc, src, className, style, onLoad, onError, loading = 'lazy', alt = '', ...rest }: ImageProps) {
  const [state, setState] = useState<'loading' | 'loaded' | 'error'>('loading');
  const frame = useRef<HTMLSpanElement>(null);
  const dark = useDarkScheme(frame, darkSrc !== undefined);
  return (
    <span ref={frame} className={cx(styles.frame, rounded && styles.rounded, className)} style={{ aspectRatio: ratio, ...style }} data-state={state}>
      {state === 'error' ? (
        <span className={styles.fallback}>{fallback ?? <span aria-hidden="true">🖼</span>}</span>
      ) : (
        <img
          {...rest}
          src={dark && darkSrc ? darkSrc : src}
          alt={alt}
          loading={loading}
          decoding="async"
          className={cx(styles.img, styles[fit])}
          onLoad={(e) => {
            setState('loaded');
            onLoad?.(e);
          }}
          onError={(e) => {
            setState('error');
            onError?.(e);
          }}
        />
      )}
    </span>
  );
}
