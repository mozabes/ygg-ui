import { useEffect, useRef } from 'react';
import type { PropsOf } from '../../internal/props';
import { mergeRefs } from '../../internal/refs';

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export type FocusTrapProps = PropsOf<
  'div',
  {
    /** Keep focus inside. Turn off to let it go. */
    active?: boolean;
    /** Move focus to the first control inside when it starts. */
    autoFocus?: boolean;
    /** Give focus back to where it was when it ends. */
    restoreFocus?: boolean;
  }
>;

/**
 * Keeps Tab / Shift+Tab inside its children while active. Native modal `<dialog>`s (Dialog,
 * Drawer) don't need this; use it for custom non-dialog overlays.
 */
export function FocusTrap({ active = true, autoFocus = true, restoreFocus = true, children, ref, ...rest }: FocusTrapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const previouslyFocused = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!active) return;
    previouslyFocused.current = document.activeElement as HTMLElement | null;
    if (autoFocus) containerRef.current?.querySelector<HTMLElement>(FOCUSABLE_SELECTOR)?.focus();
    return () => {
      if (restoreFocus) previouslyFocused.current?.focus();
    };
  }, [active, autoFocus, restoreFocus]);

  useEffect(() => {
    if (!active) return;
    const container = containerRef.current;
    if (!container) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return;
      const focusable = Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
      if (focusable.length === 0) {
        event.preventDefault();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    container.addEventListener('keydown', onKeyDown);
    return () => container.removeEventListener('keydown', onKeyDown);
  }, [active]);

  return (
    <div data-slot="focus-trap" {...rest} ref={mergeRefs(ref, containerRef)}>
      {children}
    </div>
  );
}
