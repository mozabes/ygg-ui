import { useCallback, type Ref, type RefCallback } from 'react';

function assign<T>(ref: Ref<T> | undefined, value: T | null) {
  if (typeof ref === 'function') ref(value);
  else if (ref) ref.current = value;
}

/** One ref callback that writes to several refs: the caller's plus the component's own. */
export function mergeRefs<T>(...refs: (Ref<T> | undefined)[]): RefCallback<T> {
  return (value) => {
    for (const ref of refs) assign(ref, value);
  };
}

/** `mergeRefs`, stable across renders while the refs themselves don't change. */
export function useMergedRefs<T>(...refs: (Ref<T> | undefined)[]): RefCallback<T> {
  // The refs are the dependencies, and how many there are never changes between renders.
  // oxlint-disable-next-line react/use-memo, react/exhaustive-deps
  return useCallback(mergeRefs(...refs), refs);
}
