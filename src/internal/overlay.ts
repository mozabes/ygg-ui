import {
  useCallback,
  useEffect,
  useId,
  useRef,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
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
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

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
    // `close` also fires for <form method="dialog"> submits; keep React in step.
    const onNativeClose = () => onCloseRef.current?.();
    el.addEventListener('cancel', onCancel);
    el.addEventListener('close', onNativeClose);
    return () => {
      el.removeEventListener('cancel', onCancel);
      el.removeEventListener('close', onNativeClose);
    };
  }, [closeOnEscape]);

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
  }, [open, closeOnEscape]);

  const dialogProps = {
    ref: (el: HTMLDialogElement | null) => {
      ref.current = el;
    },
    onClick: (e: ReactMouseEvent<HTMLDialogElement>) => {
      if (closeOnBackdrop && e.target === e.currentTarget) onCloseRef.current?.();
    },
  };

  return { ref, dialogProps };
}
