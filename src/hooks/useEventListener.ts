import { useEffect, useRef } from 'react';

type Target = Window | Document | HTMLElement | MediaQueryList | null | undefined;

/** Adds a DOM event listener for the component's lifetime. The handler may change freely. */
export function useEventListener<E extends Event = Event>(
  target: Target | (() => Target),
  type: string,
  handler: (event: E) => void,
  options?: AddEventListenerOptions,
) {
  const saved = useRef(handler);
  saved.current = handler;
  const capture = options?.capture;
  const passive = options?.passive;

  useEffect(() => {
    const el = typeof target === 'function' ? target() : target;
    if (!el) return;
    const listener = (e: Event) => saved.current(e as E);
    el.addEventListener(type, listener, { capture, passive });
    return () => el.removeEventListener(type, listener, { capture });
  }, [target, type, capture, passive]);
}
