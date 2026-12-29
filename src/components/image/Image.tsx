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
    /** Shown if the image fails to load, or there is no `src`. */
    fallback?: ReactNode;
    /** Rounded corners (`true` is `large`), or a circle: give that `ratio={1}`. */
    rounded?: boolean | 'small' | 'medium' | 'large' | 'circle';
    /** Width of the image on the page: pixels, or any CSS length such as `100%`. With `ratio`, the height follows. */
    width?: number | string;
    /** A version for dark themes (a logo drawn for a dark background). Used whenever the image sits in a dark colour scheme. */
    darkSrc?: string;
  }
>;

/**
 * An `<img>` that lazy-loads, fades in, and shows a fallback on error. Native props go to the img.
 * With `darkSrc` it swaps to that file under a dark theme (read from the computed `color-scheme`, so
 * any theme and a themed subtree both work) and back when the theme changes.
 */
export function Image({ ratio, fit = 'cover', fallback, rounded = false, width, darkSrc, src, className, style, onLoad, onError, loading = 'lazy', alt = '', ...rest }: ImageProps) {
  const [state, setState] = useState<'loading' | 'loaded'>('loading');
  const frame = useRef<HTMLSpanElement>(null);
  const [failed, setFailed] = useState<string>();
  const missing = !src || failed === src;
  const dark = useDarkScheme(frame, darkSrc !== undefined);
  return (
    <span ref={frame} data-slot="image" className={cx(styles.frame, rounded && styles[rounded === true ? 'large' : rounded], className)} style={{ aspectRatio: ratio, width, ...style }} data-state={missing ? 'error' : state}>
      {missing ? (
        <span className={styles.fallback}>{fallback === undefined ? <span aria-hidden="true">🖼</span> : fallback}</span>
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
            setFailed(src);
            onError?.(e);
          }}
        />
      )}
    </span>
  );
}
