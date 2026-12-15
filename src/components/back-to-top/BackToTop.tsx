import { useEffect, useState } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import styles from './BackToTop.module.css';

export type BackToTopProps = PropsOf<
  'button',
  {
    /** Scroll distance, px, before it appears. */
    threshold?: number;
    /** Accessible name. */
    label?: string;
  }
>;

/** Floating button that appears after scrolling `threshold` px and scrolls to the top. */
export function BackToTop({ threshold = 400, label = 'Back to top', className, onClick, ...rest }: BackToTopProps) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > threshold);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [threshold]);
  return (
    <button
      type="button"
      data-slot="back-to-top"
      {...rest}
      className={cx(styles.button, visible && styles.visible, className)}
      onClick={(e) => {
        window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
        onClick?.(e);
      }}
      aria-label={label}
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
    >
      <svg viewBox="0 0 24 24" className={styles.icon} aria-hidden="true">
        <polyline points="6 15 12 9 18 15" />
      </svg>
    </button>
  );
}
