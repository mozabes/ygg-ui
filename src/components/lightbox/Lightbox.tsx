import { useEffect, useRef, type TouchEvent } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon } from '../../internal/icons';
import { useModal } from '../../internal/overlay';
import { useHostedToasts } from '../../internal/toastHost';
import overlay from '../../internal/overlay.module.css';
import styles from './Lightbox.module.css';

export interface LightboxItem {
  src: string;
  alt?: string;
  caption?: string;
  /** `video` plays inline with native controls. */
  type?: 'image' | 'video';
}

export type LightboxProps = {
  /** What it pages through. */
  items: LightboxItem[];
  /** Index of the item shown; `null` closes it. */
  index: number | null;
  /** Fires with the next index, or `null` to close. */
  onIndexChange: (index: number | null) => void;
  /** Wrap from last to first. */
  loop?: boolean;
  className?: string;
};

/** How far a finger travels sideways to turn the page, px. */
const SWIPE = 50;

/** Full-screen viewer for images and videos. Arrow keys and a sideways swipe page, Escape closes. */
export function Lightbox({ items, index, onIndexChange, loop = true, className }: LightboxProps) {
  const open = index !== null && index >= 0 && index < items.length;
  const { dialogProps } = useModal({ open, onClose: () => onIndexChange(null) });
  const toasts = useHostedToasts(open);
  const go = (delta: number) => {
    if (index === null) return;
    const next = index + delta;
    if (next < 0 || next >= items.length) {
      if (loop) onIndexChange((next + items.length) % items.length);
    } else onIndexChange(next);
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  });

  const from = useRef<{ x: number; y: number } | null>(null);
  const onTouchStart = (e: TouchEvent) => {
    // Two fingers zoom, a zoomed picture is dragged about, and a video has its own slider.
    const turns = e.touches.length === 1 && (window.visualViewport?.scale ?? 1) <= 1.01 && !(e.target as Element).closest('video');
    from.current = turns ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
  };
  const onTouchEnd = (e: TouchEvent) => {
    if (!from.current) return;
    const dx = e.changedTouches[0].clientX - from.current.x;
    const dy = e.changedTouches[0].clientY - from.current.y;
    from.current = null;
    if (Math.abs(dx) > SWIPE && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? 1 : -1);
  };

  const item = open ? items[index] : undefined;
  return (
    <dialog {...dialogProps} data-slot="lightbox" aria-label="Media viewer" className={cx(overlay.modal, styles.lightbox, className)}>
      {item && (
        <div className={styles.stage} onClick={(e) => e.target === e.currentTarget && onIndexChange(null)} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
          {item.type === 'video' ? (
            <video key={item.src} className={styles.media} src={item.src} controls autoPlay playsInline />
          ) : (
            <img key={item.src} className={styles.media} src={item.src} alt={item.alt ?? ''} />
          )}
          {item.caption && <p data-slot="lightbox-caption" className={styles.caption}>{item.caption}</p>}
          <span className={styles.counter}>
            {(index ?? 0) + 1} / {items.length}
          </span>
          <button type="button" className={cx(styles.button, styles.close)} aria-label="Close" onClick={() => onIndexChange(null)}>
            <CloseIcon />
          </button>
          {items.length > 1 && (
            <>
              <button type="button" className={cx(styles.button, styles.prev)} aria-label="Previous" onClick={() => go(-1)}>
                <ChevronLeftIcon />
              </button>
              <button type="button" className={cx(styles.button, styles.next)} aria-label="Next" onClick={() => go(1)}>
                <ChevronRightIcon />
              </button>
            </>
          )}
        </div>
      )}
      {toasts}
    </dialog>
  );
}
