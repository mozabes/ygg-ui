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
import styles from './Toast.module.css';

export type ToastVariant = 'primary' | 'success' | 'warning' | 'danger' | 'neutral';
export type ToastPosition = 'top-start' | 'top' | 'top-end' | 'bottom-start' | 'bottom' | 'bottom-end';

export interface ToastOptions {
  variant?: ToastVariant;
  /** Bold first line. */
  title?: ReactNode;
  message?: ReactNode;
  icon?: ReactNode;
  /** ms before it closes itself; 0 keeps it until dismissed. Paused while hovered. */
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
  if (!ctx) throw new Error('useToast must be used within a ToastProvider');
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
      className={cx(styles.toast, styles[data.variant])}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
    >
      {data.icon && <span className={styles.icon} aria-hidden="true">{data.icon}</span>}
      <div className={styles.content}>
        {data.title && <div className={styles.title}>{data.title}</div>}
        {data.message}
      </div>
      {data.action && (
        <button
          type="button"
          className={styles.action}
          onClick={() => {
            data.action?.onClick();
            onClose(data.id);
          }}
        >
          {data.action.label}
        </button>
      )}
      <button type="button" className={styles.close} onClick={() => onClose(data.id)} aria-label="Close">
        <CloseIcon />
      </button>
    </div>
  );
}

export interface ToastProviderProps {
  children: ReactNode;
  position?: ToastPosition;
  /** Oldest toasts beyond this count are dropped. */
  limit?: number;
}

/** Renders toasts in a manual popover, so they sit in the top layer above any dialog. */
export function ToastProvider({ children, position = 'bottom-end', limit = 5 }: ToastProviderProps) {
  const [toasts, setToasts] = useState<ToastData[]>([]);
  const prefix = useId();
  const counter = useRef(0);
  const region = useRef<HTMLDivElement>(null);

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

  // Re-show on every change so the region is re-promoted above dialogs opened since.
  useEffect(() => {
    const el = region.current;
    if (!el) return;
    if (el.matches(':popover-open')) el.hidePopover();
    if (toasts.length) el.showPopover();
  }, [toasts]);

  const api = useMemo(() => ({ toast, dismiss }), [toast, dismiss]);

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div ref={region} popover="manual" aria-live="polite" className={cx(styles.region, styles[position])}>
        {toasts.map((t) => (
          <ToastItem key={t.id} data={t} onClose={dismiss} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}
