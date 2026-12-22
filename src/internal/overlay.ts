import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useId,
  useRef,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { useLatest } from './useLatest';
import { useControllableState } from '../hooks/useControllableState';

/**
 * Overlays are built on the platform, not on portals and z-index:
 *
 * - Floating panels (popover, dropdown, menu, tooltip, combobox list, ...) use the native
 *   `popover` attribute. That puts them in the top layer (nothing can clip or cover them),
 *   and `popover="auto"` gives Escape and click-outside dismissal for free, including correct
 *   behaviour for nested popovers such as submenus.
 * - They are positioned with CSS anchor positioning: the trigger gets `anchor-name`, the panel
 *   `position-anchor` + `position-area`, and `position-try-fallbacks` flips it when it would
 *   overflow the viewport. See overlay.module.css.
 * - Modal surfaces (dialog, alert dialog, drawer, sheet, command palette) use `<dialog>` with
 *   `showModal()`: top layer, inert page behind, focus moved in and restored on close, Escape
 *   as a `cancel` event. Page scroll is locked by one rule in src/index.css.
 */

export type Placement =
  | 'top'
  | 'top-start'
  | 'top-end'
  | 'bottom'
  | 'bottom-start'
  | 'bottom-end'
  | 'left'
  | 'left-start'
  | 'left-end'
  | 'right'
  | 'right-start'
  | 'right-end';

/** CSS custom properties are valid style keys; this lets them through without casts. */
export type StyleWithVars = CSSProperties & Record<`--${string}`, string | number | undefined>;

interface UsePopoverOptions {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** `auto` dismisses on Escape / outside click and closes sibling popovers; `manual` never does. */
  mode?: 'auto' | 'manual';
  placement?: Placement;
  /** Gap between trigger and panel, in px. */
  distance?: number;
}

export function usePopover({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  mode = 'auto',
  placement = 'bottom-start',
  distance = 4,
}: UsePopoverOptions = {}) {
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const panelRef = useRef<HTMLElement | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const anchor = `--ygg-anchor-${useId().replace(/[^a-zA-Z0-9-]/g, '')}`;

  // A click on the trigger while open is "outside" the popover, so light dismiss closes it on
  // pointerdown and the click would immediately reopen it. Remember the state at pointerdown.
  const openAtPointerDown = useRef(false);

  // Mirror React state onto the element.
  useEffect(() => {
    const el = panelRef.current;
    if (!el) return;
    const showing = el.matches(':popover-open');
    if (open && !showing) el.showPopover();
    if (!open && showing) el.hidePopover();
  }, [open]);

  // Keep the panel on screen. Browsers with CSS anchor positioning place and flip it themselves;
  // for those this only nudges it back inside the viewport when it is still too wide or low (a
  // menu opened from a trigger at the right edge of a phone). Browsers without anchor
  // positioning ignore the CSS placement, so place the panel by hand first, then nudge. The panel
  // is position: fixed, so without anchor positioning it must be placed again whenever the page
  // scrolls or resizes, or it stays where the trigger used to be.
  useEffect(() => {
    if (!open) return;
    const anchored = CSS.supports('anchor-name', '--a');
    const place = () => {
      const el = panelRef.current;
      const tr = triggerRef.current;
      if (!el || !tr) return;
      const margin = 8;
      const vw = document.documentElement.clientWidth;
      const vh = window.innerHeight;
      el.style.translate = '';
      if (!anchored) {
        const t = tr.getBoundingClientRect();
        const p = el.getBoundingClientRect();
        const [side, physical] = placement.split('-');
        // Start and end follow the text direction, as they do under anchor positioning.
        const rtl = getComputedStyle(tr).direction === 'rtl';
        const align = rtl && (side === 'top' || side === 'bottom') ? (physical === 'start' ? 'end' : physical === 'end' ? 'start' : physical) : physical;
        let top: number;
        let left: number;
        if (side === 'bottom' || side === 'top') {
          const below = t.bottom + distance;
          const above = t.top - p.height - distance;
          // Prefer the requested side; use the other if it does not fit.
          top = side === 'bottom' ? (below + p.height > vh - margin && above > margin ? above : below) : above < margin && below + p.height <= vh - margin ? below : above;
          left = align === 'end' ? t.right - p.width : align === 'start' ? t.left : t.left + (t.width - p.width) / 2;
        } else {
          left = side === 'right' ? t.right + distance : t.left - p.width - distance;
          top = align === 'end' ? t.bottom - p.height : align === 'start' ? t.top : t.top + (t.height - p.height) / 2;
        }
        el.style.top = `${top}px`;
        el.style.left = `${left}px`;
      }
      const r = el.getBoundingClientRect();
      let dx = 0;
      let dy = 0;
      if (r.right > vw - margin) dx = vw - margin - r.right;
      if (r.left + dx < margin) dx = margin - r.left;
      if (r.bottom > vh - margin) dy = Math.min(0, vh - margin - r.bottom);
      if (r.top + dy < margin) dy = margin - r.top;
      if (dx || dy) el.style.translate = `${dx}px ${dy}px`;
    };
    let raf = requestAnimationFrame(place);
    const again = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(place);
    };
    window.addEventListener('resize', again);
    // Capture: a scroll inside any scrolling ancestor moves the trigger too.
    if (!anchored) window.addEventListener('scroll', again, { capture: true, passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', again);
      window.removeEventListener('scroll', again, { capture: true });
    };
  }, [open, placement, distance]);

  // And the element's state back onto React, for light dismiss and Escape.
  useEffect(() => {
    const el = panelRef.current;
    if (!el) return;
    const onToggle = (event: Event) => {
      const next = (event as ToggleEvent).newState === 'open';
      setOpen(next);
      if (!next && mode === 'auto' && el.contains(document.activeElement)) {
        triggerRef.current?.focus({ preventScroll: true });
      }
    };
    el.addEventListener('toggle', onToggle);
    return () => el.removeEventListener('toggle', onToggle);
  }, [setOpen, mode]);

  // The platform closes auto popovers on a trusted Escape. Handle it here too so synthetic
  // events (tests, scripted UIs) behave the same.
  useEffect(() => {
    if (!open || mode !== 'auto') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return;
      setOpen(false);
      if (panelRef.current?.contains(document.activeElement)) triggerRef.current?.focus({ preventScroll: true });
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, mode, setOpen]);

  const toggle = useCallback(() => setOpen(!openAtPointerDown.current), [setOpen]);

  const triggerProps = {
    ref: (el: HTMLElement | null) => {
      triggerRef.current = el;
    },
    style: { '--ygg-anchor': anchor } as StyleWithVars,
    'aria-expanded': open,
    onPointerDown: (_e: ReactPointerEvent) => {
      openAtPointerDown.current = open;
    },
    onClick: (_e: ReactMouseEvent) => {
      // Keyboard activation fires click with no pointerdown before it.
      if (_e.detail === 0) openAtPointerDown.current = open;
      toggle();
    },
    onKeyDown: (e: ReactKeyboardEvent) => {
      if (e.key === 'ArrowDown' && !open) {
        e.preventDefault();
        openAtPointerDown.current = false;
        toggle();
      }
    },
  };

  const panelProps = {
    ref: (el: HTMLElement | null) => {
      panelRef.current = el;
    },
    popover: mode,
    'data-placement': placement,
    style: { '--ygg-anchor': anchor, '--ygg-popover-distance': `${distance}px` } as StyleWithVars,
  };

  return {
    open,
    setOpen,
    anchor,
    triggerRef,
    panelRef,
    triggerProps,
    panelProps,
  };
}

interface UseModalOptions {
  open: boolean;
  onClose?: () => void;
  /** Close when the backdrop (outside the panel) is clicked. */
  closeOnBackdrop?: boolean;
  /** Close on Escape. */
  closeOnEscape?: boolean;
}

/**
 * Drives a `<dialog>` from an `open` prop. The `<dialog>` itself must have no padding and hold
 * the visible panel as its only child, so a click whose target is the `<dialog>` is a click on
 * the backdrop.
 */
export function useModal({
  open,
  onClose,
  closeOnBackdrop = true,
  closeOnEscape = true,
}: UseModalOptions) {
  const ref = useRef<HTMLDialogElement | null>(null);
  const onCloseRef = useLatest(onClose);
  const openRef = useLatest(open);
  // Where the press that became this click started: see onClick below.
  const pressedBackdrop = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onCancel = (e: Event) => {
      e.preventDefault();
      if (closeOnEscape) onCloseRef.current?.();
    };
    // `close` fires for every close, including the one the effect above makes once `open` is
    // already false: that one has been reported. Only tell the app about a close it didn't ask for
    // (a <form method="dialog"> submit, or the browser insisting on Escape).
    const onNativeClose = () => {
      if (!openRef.current) return;
      onCloseRef.current?.();
      // The app may say no and keep `open`; put the dialog back in step with it.
      requestAnimationFrame(() => {
        if (openRef.current && el.isConnected && !el.open) el.showModal();
      });
    };
    el.addEventListener('cancel', onCancel);
    el.addEventListener('close', onNativeClose);
    return () => {
      el.removeEventListener('cancel', onCancel);
      el.removeEventListener('close', onNativeClose);
    };
  }, [closeOnEscape, onCloseRef, openRef]);

  // Trusted Escape arrives as `cancel`; synthetic ones (tests, scripted UIs) don't, so listen
  // for those too. Only the topmost open modal reacts.
  useEffect(() => {
    if (!open || !closeOnEscape) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.isTrusted || e.defaultPrevented) return;
      const modals = document.querySelectorAll('dialog[open]');
      if (modals[modals.length - 1] === ref.current) onCloseRef.current?.();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, closeOnEscape, onCloseRef]);

  const dialogProps = {
    ref: (el: HTMLDialogElement | null) => {
      ref.current = el;
    },
    // Without this, Chrome closes the dialog on a second Escape whatever `cancel` says.
    closedby: closeOnEscape ? ('closerequest' as const) : ('none' as const),
    // Selecting text and letting go outside the panel also clicks the <dialog>. Only a press that
    // starts and ends on the backdrop counts.
    onPointerDown: (e: ReactPointerEvent<HTMLDialogElement>) => {
      pressedBackdrop.current = e.target === e.currentTarget;
    },
    onPointerUp: (e: ReactPointerEvent<HTMLDialogElement>) => {
      if (e.target !== e.currentTarget) pressedBackdrop.current = false;
    },
    onClick: (e: ReactMouseEvent<HTMLDialogElement>) => {
      const onBackdrop = pressedBackdrop.current && e.target === e.currentTarget;
      pressedBackdrop.current = false;
      if (closeOnBackdrop && onBackdrop) onCloseRef.current?.();
    },
  };

  return { ref, dialogProps };
}

const CONTROL = 'button, a[href], input, select, textarea, [tabindex]:not([tabindex="-1"]), [role="menuitem"], [role="button"]';

/**
 * Popover, Dropdown and Tooltip take any node as their trigger and wrap it in a span for anchoring.
 * ARIA state on that span is never announced: it belongs on the control inside. This puts it there,
 * on the wrapper's first focusable descendant, and takes it off again on unmount. A description is
 * added to the control's own; for the rest the control's own value wins.
 */
export function useWrappedTriggerAria(
  wrapper: { current: HTMLElement | null },
  attributes: Record<string, string | undefined>,
  /** Name this element's unnamed `role` child after the control (a menu after the button that opens it). */
  labels?: { panel: { current: HTMLElement | null }; role: string },
) {
  const signature = JSON.stringify(attributes);
  const fallbackId = `ygg-trigger-${useId().replace(/[^a-zA-Z0-9-]/g, '')}`;
  useLayoutEffect(() => {
    const control = wrapper.current?.matches(CONTROL) ? wrapper.current : wrapper.current?.querySelector<HTMLElement>(CONTROL);
    if (!control) return;
    const named = labels?.panel.current?.querySelector<HTMLElement>(`[role="${labels.role}"]`);
    let labelled: HTMLElement | null = null;
    if (named && !named.hasAttribute('aria-label') && !named.hasAttribute('aria-labelledby')) {
      if (!control.id) control.setAttribute('id', fallbackId);
      named.setAttribute('aria-labelledby', control.id);
      labelled = named;
    }
    const set = JSON.parse(signature) as Record<string, string | undefined>;
    const before: Record<string, string | null> = {};
    for (const [name, value] of Object.entries(set)) {
      before[name] = control.getAttribute(name);
      if (name === 'aria-describedby' && value !== undefined && before[name] !== null) {
        control.setAttribute(name, `${before[name]} ${value}`);
        continue;
      }
      // The trigger's own value wins (a Menubar item already says aria-haspopup="menu").
      if (value === undefined || (before[name] !== null && name !== 'aria-expanded' && name !== 'aria-disabled')) continue;
      control.setAttribute(name, value);
    }
    return () => {
      for (const [name, value] of Object.entries(before)) {
        if (value === null) control.removeAttribute(name);
        else control.setAttribute(name, value);
      }
      labelled?.removeAttribute('aria-labelledby');
      if (control.id === fallbackId) control.removeAttribute('id');
    };
  });
}
