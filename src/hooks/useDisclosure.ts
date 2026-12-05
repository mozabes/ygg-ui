import { useCallback, useMemo, useState } from 'react';

/** Open/closed state with stable `open`, `close` and `toggle` callbacks. */
export function useDisclosure(initial = false) {
  const [isOpen, setIsOpen] = useState(initial);
  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);
  const toggle = useCallback(() => setIsOpen((v) => !v), []);
  return useMemo(() => ({ isOpen, open, close, toggle, setIsOpen }), [isOpen, open, close, toggle]);
}
