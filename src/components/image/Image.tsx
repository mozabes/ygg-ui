import { useState, type ReactNode } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import styles from './Image.module.css';

export type ImageProps = PropsOf<
  'img',
  {
    /** Width:height, e.g. 16 / 9. Reserves space before load so the page doesn't jump. */
    ratio?: number;
    fit?: 'cover' | 'contain';
    /** Shown if the image fails to load. */
    fallback?: ReactNode;
    rounded?: boolean;
  }
>;

/** An `<img>` that lazy-loads, fades in, and shows a fallback on error. Native props go to the img. */
export function Image({ ratio, fit = 'cover', fallback, rounded = false, className, style, onLoad, onError, loading = 'lazy', alt = '', ...rest }: ImageProps) {
  const [state, setState] = useState<'loading' | 'loaded' | 'error'>('loading');
  return (
    <span className={cx(styles.frame, rounded && styles.rounded, className)} style={{ aspectRatio: ratio, ...style }} data-state={state}>
      {state === 'error' ? (
        <span className={styles.fallback}>{fallback ?? <span aria-hidden="true">🖼</span>}</span>
      ) : (
        <img
          {...rest}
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
