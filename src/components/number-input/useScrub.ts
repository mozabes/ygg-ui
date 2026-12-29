import { useRef, type InputHTMLAttributes, type MouseEvent, type PointerEvent } from 'react';

type Input = HTMLInputElement;
type Handlers = Pick<InputHTMLAttributes<Input>, 'onPointerDown' | 'onPointerMove' | 'onPointerUp' | 'onPointerCancel' | 'onMouseDown'>;

/** Pixels a drag covers for each step. */
const PX_PER_STEP = 4;

/**
 * Changes a number by dragging sideways on its field, while it isn't being typed in. `move` gets the number so
 * far and how many steps to add, and returns what it became. `own` are the app's handlers, which still run.
 */
export function useScrub(own: Handlers, value: number, move: (from: number, steps: number) => number) {
  const drag = useRef<{ id: number; x: number; steps: number; last: number; moved: boolean } | null>(null);
  return {
    onPointerDown(e: PointerEvent<Input>) {
      own.onPointerDown?.(e);
      if (drag.current || e.button !== 0 || e.currentTarget === document.activeElement) return;
      // The field being typed in, if any, commits what it has.
      if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
      drag.current = { id: e.pointerId, x: e.clientX, steps: 0, last: value, moved: false };
      if (e.isTrusted) e.currentTarget.setPointerCapture(e.pointerId);
    },
    onPointerMove(e: PointerEvent<Input>) {
      own.onPointerMove?.(e);
      const d = drag.current;
      if (d?.id !== e.pointerId) return;
      const steps = Math.trunc((e.clientX - d.x) / PX_PER_STEP);
      if (steps === d.steps) return;
      d.last = move(d.last, (steps - d.steps) * (e.shiftKey ? 10 : 1));
      d.steps = steps;
      d.moved = true;
    },
    onPointerUp(e: PointerEvent<Input>) {
      own.onPointerUp?.(e);
      const d = drag.current;
      if (d?.id !== e.pointerId) return;
      drag.current = null;
      // A click: type. A finger's tap focuses the field by itself.
      if (d.moved || e.pointerType !== 'mouse') return;
      e.currentTarget.focus();
      e.currentTarget.select();
    },
    onPointerCancel(e: PointerEvent<Input>) {
      own.onPointerCancel?.(e);
      if (drag.current?.id === e.pointerId) drag.current = null;
    },
    // The press itself would focus the field and start selecting its text.
    onMouseDown(e: MouseEvent<Input>) {
      own.onMouseDown?.(e);
      if (drag.current) e.preventDefault();
    },
  };
}
