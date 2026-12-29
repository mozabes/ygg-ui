import { Children, useEffect, useRef, useState } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { ChevronLeftIcon, ChevronRightIcon } from '../../internal/icons';
import styles from './Carousel.module.css';

export type CarouselProps = PropsOf<
  'div',
  {
    /** Slides visible at once. */
    perView?: number;
    /** Space between slides, any CSS length. */
    gap?: string;
    /** Advance every N ms; paused on hover/focus. 0 disables. */
    autoplay?: number;
    /** Previous and next buttons. */
    showArrows?: boolean;
    /** A dot per position, to jump to it. */
    showDots?: boolean;
    /** Accessible name. */
    label?: string;
  }
>;

/** CSS scroll-snap slider: swipe, trackpad, keyboard and arrow buttons all work natively. */
export function Carousel({ perView = 1, gap = '1rem', autoplay = 0, showArrows = true, showDots = true, label = 'Carousel', children, className, style, ...rest }: CarouselProps) {
  const track = useRef<HTMLDivElement>(null);
  const slides = Children.toArray(children);
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const pages = Math.max(1, slides.length - perView + 1);

  const goTo = (i: number) => {
    const t = track.current;
    const slide = t?.children[Math.max(0, Math.min(i, slides.length - 1))] as HTMLElement | undefined;
    if (t && slide) t.scrollTo({ left: slide.offsetLeft - t.offsetLeft, behavior: 'smooth' });
  };

  // Track which slide is at the start of the viewport.
  useEffect(() => {
    const t = track.current;
    if (!t) return;
    const onScroll = () => {
      const w = (t.children[0] as HTMLElement | undefined)?.offsetWidth ?? 1;
      setCurrent(Math.round(t.scrollLeft / (w + parseFloat(getComputedStyle(t).columnGap || '0'))));
    };
    t.addEventListener('scroll', onScroll, { passive: true });
    return () => t.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!autoplay || paused) return;
    const id = setInterval(() => goTo(current + 1 >= pages ? 0 : current + 1), autoplay);
    return () => clearInterval(id);
  });

  return (
    <section
      aria-roledescription="carousel"
      aria-label={label}
      data-slot="carousel"
      {...rest}
      className={cx(styles.carousel, className)}
      style={{ '--ygg-carousel-per-view': perView, '--ygg-carousel-gap': gap, ...style } as typeof style}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div ref={track} className={styles.track} tabIndex={0}>
        {slides.map((slide, i) => (
          <div key={i} className={styles.slide} role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${slides.length}`}>
            {slide}
          </div>
        ))}
      </div>
      {showArrows && pages > 1 && (
        <>
          <button type="button" className={cx(styles.arrow, styles.prev)} aria-label="Previous slide" disabled={current <= 0} onClick={() => goTo(current - 1)}>
            <ChevronLeftIcon />
          </button>
          <button type="button" className={cx(styles.arrow, styles.next)} aria-label="Next slide" disabled={current >= pages - 1} onClick={() => goTo(current + 1)}>
            <ChevronRightIcon />
          </button>
        </>
      )}
      {showDots && pages > 1 && (
        <div className={styles.dots}>
          {Array.from({ length: pages }, (_, i) => (
            <button key={i} type="button" className={cx(styles.dot, i === current && styles.activeDot)} aria-label={`Go to slide ${i + 1}`} aria-current={i === current || undefined} onClick={() => goTo(i)} />
          ))}
        </div>
      )}
    </section>
  );
}
