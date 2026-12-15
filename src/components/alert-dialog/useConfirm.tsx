import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { AlertDialog, type AlertDialogProps } from './AlertDialog';

export type ConfirmOptions = Pick<AlertDialogProps, 'label' | 'description' | 'confirmLabel' | 'cancelLabel' | 'variant'>;
export type ConfirmFn = (options: ConfirmOptions, onYes: () => void) => void;

const ConfirmContext = createContext<ConfirmFn | null>(null);

/**
 * Put once near the root. Renders the one AlertDialog that `useConfirm()` callers open, so
 * handlers can ask "are you sure?" without each screen mounting its own dialog.
 */
export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [pending, setPending] = useState<{ options: ConfirmOptions; onYes: () => void } | null>(null);
  const ask = useMemo<ConfirmFn>(() => (options, onYes) => setPending({ options, onYes }), []);
  const close = () => setPending(null);
  return (
    <ConfirmContext.Provider value={ask}>
      {children}
      <AlertDialog
        {...(pending?.options ?? { label: '' })}
        open={pending !== null}
        onCancel={close}
        onConfirm={() => {
          pending?.onYes();
          close();
        }}
      />
    </ConfirmContext.Provider>
  );
}

/**
 * `window.confirm` replacement: `const confirm = useConfirm();` then
 * `confirm({ label: 'Delete this note?', confirmLabel: 'Delete', variant: 'danger' }, () => remove())`.
 */
export function useConfirm(): ConfirmFn {
  const ask = useContext(ConfirmContext);
  if (!ask) throw new Error('ygg-ui useConfirm: no <ConfirmProvider> above this component. Wrap the app in <ConfirmProvider>…</ConfirmProvider> once, at the root. (npx ygg-ui docs ConfirmProvider)');
  return ask;
}
