import { createContext, useContext, useId, useLayoutEffect, type ReactNode } from 'react';

/**
 * An open modal `<dialog>` makes everything outside it inert, the top layer included, so a toast
 * rendered at the root could be seen over a dialog but not clicked. The topmost open modal hosts
 * the toasts instead, and hands them back when it closes.
 */
export interface ToastHost {
  hosts: string[];
  add: (id: string) => void;
  remove: (id: string) => void;
  render: () => ReactNode;
}

export const ToastHostContext = createContext<ToastHost | null>(null);

/** For a modal: the toasts to render inside it, if it is the topmost one. */
export function useHostedToasts(open: boolean): ReactNode {
  const host = useContext(ToastHostContext);
  const id = useId();
  const add = host?.add;
  const remove = host?.remove;
  useLayoutEffect(() => {
    if (!open || !add || !remove) return;
    add(id);
    return () => remove(id);
  }, [open, id, add, remove]);
  return host && open && host.hosts[host.hosts.length - 1] === id ? host.render() : null;
}
