import { useEffect, useId, useRef, useState, type CSSProperties } from 'react';
import { cx } from '../../internal/cx';
import type { PropsOf } from '../../internal/props';
import { useControllableState } from '../../hooks/useControllableState';
import { Button } from '../button/Button';
import styles from './ShowMore.module.css';

export type ShowMoreProps = PropsOf<
  'div',
  {
    /** Height it is cut to, any CSS length. Shorter content is left alone, with no button. */
    height?: string;
    /** Whether all of it shows (controlled). */
    open?: boolean;
    /** Whether all of it shows at first, when uncontrolled. */
    defaultOpen?: boolean;
    /** Fires when it is opened or cut again. */
    onOpenChange?: (open: boolean) => void;
    /** Words on the button while it is cut. */
    moreLabel?: string;
    /** Words on the button while all of it shows. */
    lessLabel?: string;
  }
>;

/**
 * Cuts long content to a height, with a button for the rest. For text cut to a number of lines with
 * no button use `Text lines`; to hide something entirely use `Collapsible` or `Details`.
 *
 * Parts (`data-slot`): `show-more`, `show-more-content`, `show-more-button`.
 */
export function ShowMore({ height = '8rem', open, defaultOpen = false, onOpenChange, moreLabel = 'Show more', lessLabel = 'Show less', children, className, ...rest }: ShowMoreProps) {
  const [all, setAll] = useControllableState({ value: open, defaultValue: defaultOpen, onChange: onOpenChange });
  const [long, setLong] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const id = useId();

  useEffect(() => {
    if (!box.current || !content.current) return;
    const measure = () => {
      // The limit in pixels, whatever unit it was given in.
      const limit = parseFloat(getComputedStyle(box.current!).getPropertyValue('scroll-margin-top')) || 0;
      setLong(content.current!.offsetHeight > limit + 1);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(content.current);
    return () => observer.disconnect();
  }, [height]);

  const cut = long && !all;
  return (
    <div data-slot="show-more" {...rest} className={cx(styles.root, className)}>
      <div
        ref={box}
        id={id}
        className={cx(styles.box, !all && styles.limited, cut && styles.cut)}
        style={{ '--ygg-show-more-height': height } as CSSProperties}
        // Tabbing to a link in the hidden part shows it. The browser has already scrolled the link into the box.
        onFocus={(e) => {
          const el = box.current;
          if (cut && el && e.target.getBoundingClientRect().bottom + el.scrollTop > el.getBoundingClientRect().bottom) setAll(true);
        }}
      >
        <div ref={content} data-slot="show-more-content" className={styles.content}>{children}</div>
      </div>
      {long && (
        <Button data-slot="show-more-button" variant="text" size="small" className={styles.button} aria-expanded={all} aria-controls={id} onClick={() => setAll(!all)}>
          {all ? lessLabel : moreLabel}
        </Button>
      )}
    </div>
  );
}
