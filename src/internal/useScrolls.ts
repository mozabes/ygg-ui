import { useEffect, useRef, useState } from 'react';

/**
 * Whether an element's content overflows it, so it can take a tab stop only then. A region that
 * scrolls has to be reachable from the keyboard, and Safari doesn't do that by itself.
 */
export function useScrolls<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [scrolls, setScrolls] = useState(false);
  const measure = () => {
    const el = ref.current;
    if (el) setScrolls(el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1);
  };
  // New content arrives with a render; a new size of the box doesn't.
  useEffect(measure);
  useEffect(() => {
    if (!ref.current) return;
    const observer = new ResizeObserver(measure);
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return [ref, scrolls] as const;
}
