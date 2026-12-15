import { useCallback, useRef, type KeyboardEvent } from 'react';

export type Orientation = 'vertical' | 'horizontal' | 'both';

interface RovingOptions {
  /** Which items take part, relative to the element the handler is attached to. */
  itemSelector: string;
  orientation?: Orientation;
  /** Wrap from last to first and back. */
  loop?: boolean;
  /** Jump to the next item whose text starts with what's been typed. */
  typeahead?: boolean;
  /**
   * Keep exactly one item at tabIndex 0 (the focused one) so Tab leaves the widget and comes
   * back to where you were. Off for menus, which are focused programmatically on open.
   */
  rovingTabIndex?: boolean;
}

const DISABLED = '[aria-disabled="true"], :disabled, [hidden]';
const COMPOSITE = '[role="menu"], [role="menubar"], [role="listbox"], [role="tablist"], [role="radiogroup"], [role="toolbar"], [role="grid"], [role="tree"]';

/**
 * Enabled, visible items under `container`. When the container is itself a composite widget
 * (a menu, listbox, ...) items belonging to a nested one, such as a submenu, are excluded.
 */
export function getItems(container: HTMLElement, selector: string): HTMLElement[] {
  const scoped = container.matches(COMPOSITE);
  return Array.from(container.querySelectorAll<HTMLElement>(selector)).filter(
    (el) =>
      !el.matches(DISABLED) &&
      el.getClientRects().length > 0 &&
      (!scoped || el.parentElement?.closest(COMPOSITE) === container),
  );
}

/** Every visible match, disabled ones included: a tree's disabled nodes can still be reached. */
export function getVisible(container: HTMLElement, selector: string): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(selector)).filter((el) => el.getClientRects().length > 0);
}

export function focusItem(items: HTMLElement[], index: number, roving: boolean) {
  const target = items[index];
  if (!target) return;
  if (roving) for (const item of items) item.tabIndex = item === target ? 0 : -1;
  target.focus();
}

/**
 * Arrow-key / Home / End / typeahead navigation for composite widgets: menus, menubars,
 * listboxes, toolbars, tab lists, toggle groups, grids of options. Items are read from the
 * DOM at keypress time, so they can come and go freely.
 */
export function useRovingFocus({
  itemSelector,
  orientation = 'vertical',
  loop = true,
  typeahead = false,
  rovingTabIndex = false,
}: RovingOptions) {
  const buffer = useRef({ text: '', at: 0 });

  return useCallback(
    (e: KeyboardEvent<HTMLElement>) => {
      const items = getItems(e.currentTarget, itemSelector);
      if (!items.length) return;
      const active = document.activeElement as HTMLElement | null;
      const current = active ? items.indexOf(active) : -1;
      const last = items.length - 1;
      const step = (delta: number) => {
        let next = current + delta;
        if (current < 0) next = delta > 0 ? 0 : last;
        else if (next < 0) next = loop ? last : 0;
        else if (next > last) next = loop ? 0 : last;
        return next;
      };

      const vertical = orientation !== 'horizontal';
      const horizontal = orientation !== 'vertical';
      let next: number | null = null;

      switch (e.key) {
        case 'ArrowDown': if (vertical) next = step(1); break;
        case 'ArrowUp': if (vertical) next = step(-1); break;
        case 'ArrowRight': if (horizontal) next = step(1); break;
        case 'ArrowLeft': if (horizontal) next = step(-1); break;
        case 'Home': next = 0; break;
        case 'End': next = last; break;
        default:
          if (typeahead && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
            const now = Date.now();
            const b = buffer.current;
            b.text = now - b.at > 500 ? e.key.toLowerCase() : b.text + e.key.toLowerCase();
            b.at = now;
            // Search from the item after the current one, wrapping around.
            const order = items.map((_, i) => (current + 1 + i) % items.length);
            const hit = order.find((i) =>
              (items[i].textContent ?? '').trim().toLowerCase().startsWith(b.text),
            );
            if (hit !== undefined) next = hit;
          }
      }

      if (next === null) return;
      e.preventDefault();
      e.stopPropagation();
      focusItem(items, next, rovingTabIndex);
    },
    [itemSelector, orientation, loop, typeahead, rovingTabIndex],
  );
}
