import { useEffect, useRef, type RefObject } from 'react';

/** Calls `handler` on a pointerdown outside every element in `refs`. */
export function useClickOutside(
  refs: RefObject<HTMLElement | null> | RefObject<HTMLElement | null>[],
  handler: (event: PointerEvent) => void,
  enabled = true,
) {
  const saved = useRef(handler);
  saved.current = handler;
  const list = Array.isArray(refs) ? refs : [refs];
  const listRef = useRef(list);
  listRef.current = list;

  useEffect(() => {
    if (!enabled) return;
    const onDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (listRef.current.some((r) => r.current?.contains(target))) return;
      saved.current(e);
    };
    document.addEventListener('pointerdown', onDown, true);
    return () => document.removeEventListener('pointerdown', onDown, true);
  }, [enabled]);
}
