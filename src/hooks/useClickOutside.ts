import { useEffect, type RefObject } from 'react';
import { useLatest } from '../internal/useLatest';

/** Calls `handler` on a pointerdown outside every element in `refs`. */
export function useClickOutside(
  refs: RefObject<HTMLElement | null> | RefObject<HTMLElement | null>[],
  handler: (event: PointerEvent) => void,
  enabled = true,
) {
  const latest = useLatest({ handler, refs: Array.isArray(refs) ? refs : [refs] });

  useEffect(() => {
    if (!enabled) return;
    const onDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (latest.current.refs.some((r) => r.current?.contains(target))) return;
      latest.current.handler(e);
    };
    document.addEventListener('pointerdown', onDown, true);
    return () => document.removeEventListener('pointerdown', onDown, true);
  }, [enabled, latest]);
}
