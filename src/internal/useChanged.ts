import { useState } from 'react';

/**
 * True during the one render where `value` differs from the render before. Reset the state that
 * depends on it right there, and React renders again before anything reaches the screen.
 */
export function useChanged(value: unknown): boolean {
  const [before, setBefore] = useState(value);
  if (Object.is(before, value)) return false;
  setBefore(value);
  return true;
}
