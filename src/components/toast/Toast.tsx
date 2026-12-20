import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { cx } from '../../internal/cx';
import { CloseIcon } from '../../internal/icons';
import { ToastHostContext } from '../../internal/toastHost';
import touch from '../../internal/touch.module.css';
import styles from './Toast.module.css';

export type ToastVariant = 'primary' | 'success' | 'warning' | 'danger' | 'neutral';
export type ToastPosition = 'top-start' | 'top' | 'top-end' | 'bottom-start' | 'bottom' | 'bottom-end';

export interface ToastOptions {
  variant?: ToastVariant;
  /** Bold first line. */
  title?: ReactNode;
  message?: ReactNode;
  icon?: ReactNode;
  /** ms before it closes itself; 0 keeps it until dismissed. Paused while hovered or focused. */
  duration?: number;
  /** An inline action, e.g. Undo. */
  action?: { label: ReactNode; onClick: () => void };
}

type ToastData = Omit<ToastOptions, 'variant' | 'duration'> & Required<Pick<ToastOptions, 'variant' | 'duration'>> & {
  id: string;
};

export interface ToastApi {
  /** Shows a toast and returns its id. */
  toast: (options: ToastOptions) => string;
  dismiss: (id?: string) => void;
}

const ToastContext = createContext<ToastApi | null>(null);

/** Returns `toast({ title, message, variant })` for brief notifications. Needs a ToastProvider above. */
export function useToast(): ToastApi {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('ygg-ui useToast: no <ToastProvider> above this component. Wrap the app in <ToastProvider>…</ToastProvider> once, at the root. (npx ygg-ui docs ToastProvider)');
  return ctx;
}

function ToastItem({ data, onClose }: { data: ToastData; onClose: (id: string) => void }) {
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (data.duration <= 0 || paused) return;
    const t = setTimeout(() => onClose(data.id), data.duration);
    return () => clearTimeout(t);
  }, [data.id, data.duration, paused, onClose]);

  return (
    <div
      role={data.variant === 'danger' ? 'alert' : 'status'}
      data-slot="toast"
      className={cx(styles.toast, styles[data.variant])}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {data.icon && <span className={styles.icon} aria-hidden="true">{data.icon}</span>}
      <div className={styles.content}>
        {data.title && <div data-slot="toast-title" className={styles.title}>{data.title}</div>}
        {data.message}
      </div>
      {data.action && (
        <button
          type="button"
          data-slot="toast-action"
          className={styles.action}
          onClick={() => {
            data.action?.onClick();
            onClose(data.id);
          }}
        >
          {data.action.label}
        </button>
      )}
      <button type="button" data-slot="toast-close" className={cx(styles.close, touch.target)} onClick={() => onClose(data.id)} aria-label="Close">
        <CloseIcon />
      </button>
    </div>
  );
}

export interface ToastProviderProps {
  /** The app. `useToast()` works anywhere inside. */
  children: ReactNode;
  /** Corner or edge the toasts stack in. */
  position?: ToastPosition;
  /** Oldest toasts beyond this count are dropped. */
  limit?: number;
}

/** The toasts themselves, in a manual popover so they sit in the top layer. */
function ToastRegion({ toasts, position, onClose }: { toasts: ToastData[]; position: ToastPosition; onClose: (id: string) => void }) {
  const region = useRef<HTMLDivElement>(null);
  // Re-show on every change so the region is re-promoted above popovers opened since.
  useEffect(() => {
    const el = region.current;
    if (!el) return;
    if (el.matches(':popover-open')) el.hidePopover();
    if (toasts.length) el.showPopover();
  }, [toasts]);
  return (
    <div ref={region} popover="manual" aria-live="polite" data-slot="toast-region" className={cx(styles.region, styles[position])}>
      {toasts.map((t) => (
        <ToastItem key={t.id} data={t} onClose={onClose} />
      ))}
    </div>
  );
}

/**
 * Put once near the root, above everything that calls `useToast()`. Toasts show over an open dialog
 * and stay clickable there: while one is open they render inside it.
 *
 * Parts (`data-slot`): `toast-region`, `toast`, `toast-title`, `toast-action`, `toast-close`.
 */
export function ToastProvider({ children, position = 'bottom-end', limit = 5 }: ToastProviderProps) {
  const [toasts, setToasts] = useState<ToastData[]>([]);
  const prefix = useId();
  const counter = useRef(0);
  const [hosts, setHosts] = useState<string[]>([]);

  const dismiss = useCallback((id?: string) => {
    setToasts((prev) => (id ? prev.filter((t) => t.id !== id) : []));
  }, []);

  const toast = useCallback(
    (o: ToastOptions) => {
      counter.current += 1;
      const id = `${prefix}-${counter.current}`;
      setToasts((prev) => [...prev, { ...o, id, variant: o.variant ?? 'neutral', duration: o.duration ?? 4000 }].slice(-limit));
      return id;
    },
    [prefix, limit],
  );

  const api = useMemo(() => ({ toast, dismiss }), [toast, dismiss]);
  const add = useCallback((id: string) => setHosts((prev) => [...prev, id]), []);
  const remove = useCallback((id: string) => setHosts((prev) => prev.filter((h) => h !== id)), []);
  const host = useMemo(
    () => ({ hosts, add, remove, render: () => <ToastRegion toasts={toasts} position={position} onClose={dismiss} /> }),
    [hosts, add, remove, toasts, position, dismiss],
  );

  return (
    <ToastContext.Provider value={api}>
      <ToastHostContext.Provider value={host}>
        {children}
        {hosts.length === 0 && host.render()}
      </ToastHostContext.Provider>
    </ToastContext.Provider>
  );
}
