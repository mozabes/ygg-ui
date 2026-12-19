import { useRef, type PointerEvent } from 'react';

/** How far a finger moves sideways before it is a drag. Less than this and then lifted is a tap. */
const SLOP = 4;

/**
 * Follows a press anywhere on a slider, not only on its thumb. `move` gets the event and how far it
 * has come sideways since the press.
 *
 * A finger moves nothing until it goes sideways or lifts, so scrolling past a slider leaves it alone.
 * The element needs `touch-action: pan-y`: the browser then cancels the press when it starts to scroll.
 */
export function useSliderDrag<T extends HTMLElement>(move: (e: PointerEvent<T>, dx: number) => void, { mouse = false } = {}) {
  const press = useRef<{ id: number; x: number; dragging: boolean } | null>(null);
  const isPress = (e: PointerEvent<T>) => press.current?.id === e.pointerId;
  const end = (e: PointerEvent<T>) => {
    if (isPress(e)) press.current = null;
  };

  return {
    onPointerDown(e: PointerEvent<T>) {
      const isMouse = e.pointerType === 'mouse';
      if (press.current || e.button !== 0 || (isMouse && !mouse)) return;
      press.current = { id: e.pointerId, x: e.clientX, dragging: isMouse };
      if (!isMouse) return;
      // Touch is captured by the browser already.
      if (e.isTrusted) e.currentTarget.setPointerCapture(e.pointerId);
      move(e, 0);
    },
    onPointerMove(e: PointerEvent<T>) {
      const p = press.current;
      if (!p || !isPress(e)) return;
      const dx = e.clientX - p.x;
      p.dragging ||= Math.abs(dx) > SLOP;
      if (p.dragging) move(e, dx);
    },
    onPointerUp(e: PointerEvent<T>) {
      if (press.current && isPress(e)) move(e, e.clientX - press.current.x);
      end(e);
    },
    onPointerCancel: end,
    onLostPointerCapture: end,
  };
}

/** Where a point falls on a slider, as a value, and how much one pixel is worth. `thumb` is in rem. */
export function sliderValueAt(el: HTMLElement, clientX: number, min: number, max: number, thumb: number) {
  const rect = el.getBoundingClientRect();
  const thumbPx = thumb * parseFloat(getComputedStyle(document.documentElement).fontSize);
  // The thumb's centre stops half a thumb short of each end.
  const travel = Math.max(1, rect.width - thumbPx);
  const from = getComputedStyle(el).direction === 'rtl' ? rect.right - clientX : clientX - rect.left;
  const share = Math.min(1, Math.max(0, (from - thumbPx / 2) / travel));
  return { value: min + share * (max - min), perPx: (max - min) / travel, thumbPx };
}

/** Set a range input the way a person would: it snaps to its step and React's `onChange` runs. */
export function setSliderValue(input: HTMLInputElement, value: number) {
  const before = input.value;
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, String(value));
  if (input.value !== before) input.dispatchEvent(new Event('input', { bubbles: true }));
}

/**
 * Touch for one native range input: iOS moves it only when the finger lands on the thumb.
 * Spread on the input or on a wrapper it fills. A mouse stays with the browser.
 */
export function useSliderTouch(thumb: number) {
  return useSliderDrag<HTMLElement>((e) => {
    const input = e.target;
    if (!(input instanceof HTMLInputElement) || input.disabled) return;
    setSliderValue(input, sliderValueAt(input, e.clientX, Number(input.min), Number(input.max), thumb).value);
  });
}
