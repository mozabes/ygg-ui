/** The caller's handler first, then the component's own unless the caller called `preventDefault()`. */
export function compose<E extends { defaultPrevented: boolean }>(theirs: ((e: E) => void) | undefined, ours: ((e: E) => void) | undefined) {
  return (e: E) => {
    theirs?.(e);
    if (!e.defaultPrevented) ours?.(e);
  };
}
