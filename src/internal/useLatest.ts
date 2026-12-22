import { useInsertionEffect, useRef } from 'react';

/**
 * A ref that always holds the value from the last committed render, for a listener or timer that
 * outlives the render that made it. Written before any layout effect runs.
 */
export function useLatest<T>(value: T) {
  const ref = useRef(value);
  useInsertionEffect(() => {
    ref.current = value;
  });
  return ref;
}
