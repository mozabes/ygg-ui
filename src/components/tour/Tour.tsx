import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { cx } from '../../internal/cx';
import { CloseIcon } from '../../internal/icons';
import type { Placement, StyleWithVars } from '../../internal/overlay';
import { useChanged } from '../../internal/useChanged';
import overlay from '../../internal/overlay.module.css';
import { Button } from '../button/Button';
import touch from '../../internal/touch.module.css';
import styles from './Tour.module.css';

export interface TourStep {
  /** CSS selector of the element to highlight. Omit for a centred step. */
  target?: string;
  /** The heading of the card. */
  title: ReactNode;
  /** The text under it. */
  content?: ReactNode;
  placement?: Placement;
}

export interface TourProps {
  /** The stops, in order. */
  steps: TourStep[];
  /** Whether it is running. Set it to `false` in `onClose`. */
  open: boolean;
  /** Fires when it is finished, skipped or Escape is pressed. */
  onClose: () => void;
  /** Current step (controlled). */
  step?: number;
  /** Fires with the index of the step shown. */
  onStepChange?: (step: number) => void;
  /** Button texts, to translate them. */
  labels?: { next?: string; back?: string; done?: string; skip?: string };
  className?: string;
}

const ANCHOR = '--ygg-tour-anchor';

/**
 * Step-by-step product tour: dims the page, spotlights each target and anchors a card to it.
 * Arrow keys page, Escape skips.
 */
export function Tour({ steps, open, onClose, step: stepProp, onStepChange, labels = {}, className }: TourProps) {
  const [own, setOwn] = useState(0);
  const step = stepProp ?? own;
  const setStep = (n: number) => {
    if (stepProp === undefined) setOwn(n);
    onStepChange?.(n);
  };
  const card = useRef<HTMLDivElement>(null);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const current = steps[step];

  const toggled = useChanged(open);
  if (toggled && open) setOwn(0);

  // Anchor the card to the target and track its box for the spotlight.
  useLayoutEffect(() => {
    if (!open || !current) return;
    const el = current.target ? document.querySelector<HTMLElement>(current.target) : null;
    if (el) {
      el.scrollIntoView({ block: 'center', behavior: 'smooth' });
      el.style.setProperty('anchor-name', ANCHOR);
    }
    const measure = () => setRect(el ? el.getBoundingClientRect() : null);
    measure();
    window.addEventListener('scroll', measure, true);
    window.addEventListener('resize', measure);
    const c = card.current;
    if (c && !c.matches(':popover-open')) c.showPopover();
    c?.focus();
    return () => {
      el?.style.removeProperty('anchor-name');
      window.removeEventListener('scroll', measure, true);
      window.removeEventListener('resize', measure);
    };
  }, [open, step, current]);

  useEffect(() => {
    if (!open && card.current?.matches(':popover-open')) card.current.hidePopover();
  }, [open]);

  if (!open || !current) return null;
  const last = step === steps.length - 1;
  const pad = 6;

  return (
    <>
      <div
        className={styles.scrim}
        style={
          rect
            ? { clipPath: `polygon(0 0, 100% 0, 100% 100%, 0 100%, 0 0, ${rect.left - pad}px ${rect.top - pad}px, ${rect.left - pad}px ${rect.bottom + pad}px, ${rect.right + pad}px ${rect.bottom + pad}px, ${rect.right + pad}px ${rect.top - pad}px, ${rect.left - pad}px ${rect.top - pad}px)` }
            : undefined
        }
        onClick={onClose}
      />
      {rect && <div className={styles.ring} style={{ left: rect.left - pad, top: rect.top - pad, width: rect.width + pad * 2, height: rect.height + pad * 2 }} />}
      <div
        ref={card}
        data-slot="tour"
        popover="manual"
        role="dialog"
        aria-label={typeof current.title === 'string' ? current.title : 'Tour'}
        tabIndex={-1}
        data-placement={current.placement ?? 'bottom'}
        className={cx(overlay.popover, overlay.panel, styles.card, !rect && styles.centered, className)}
        style={{ '--ygg-anchor': ANCHOR, '--ygg-popover-distance': '12px' } as StyleWithVars}
        onKeyDown={(e) => {
          if (e.key === 'Escape') onClose();
          else if (e.key === 'ArrowRight' && !last) setStep(step + 1);
          else if (e.key === 'ArrowLeft' && step > 0) setStep(step - 1);
        }}
      >
        <div className={styles.head}>
          <span className={styles.progress}>
            {step + 1} / {steps.length}
          </span>
          <button type="button" className={cx(styles.close, touch.target)} aria-label={labels.skip ?? 'Skip tour'} onClick={onClose}>
            <CloseIcon />
          </button>
        </div>
        <div className={styles.title}>{current.title}</div>
        {current.content && <div className={styles.content}>{current.content}</div>}
        <div className={styles.actions}>
          {step > 0 && (
            <Button size="small" variant="neutral" onClick={() => setStep(step - 1)}>
              {labels.back ?? 'Back'}
            </Button>
          )}
          <Button size="small" variant="primary" onClick={() => (last ? onClose() : setStep(step + 1))}>
            {last ? (labels.done ?? 'Done') : (labels.next ?? 'Next')}
          </Button>
        </div>
      </div>
    </>
  );
}
