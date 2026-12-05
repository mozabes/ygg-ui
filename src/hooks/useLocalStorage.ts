import { useCallback, useSyncExternalStore } from 'react';

const EVENT = 'ygg-local-storage';

function read<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}

/**
 * JSON-serialised state persisted to localStorage, kept in sync across components and tabs.
 * Falls back to `initial` when storage is unavailable (private mode, blocked site data).
 */
export function useLocalStorage<T>(key: string, initial: T) {
  const raw = useSyncExternalStore(
    (notify) => {
      const onChange = (e: Event) => {
        if (e instanceof StorageEvent ? e.key === key : (e as CustomEvent<string>).detail === key) notify();
      };
      window.addEventListener('storage', onChange);
      window.addEventListener(EVENT, onChange);
      return () => {
        window.removeEventListener('storage', onChange);
        window.removeEventListener(EVENT, onChange);
      };
    },
    () => {
      try {
        return window.localStorage.getItem(key);
      } catch {
        return null;
      }
    },
    () => null,
  );
  const value = raw === null ? initial : read(key, initial);

  const setValue = useCallback(
    (next: T | ((prev: T) => T)) => {
      const resolved = typeof next === 'function' ? (next as (prev: T) => T)(read(key, initial)) : next;
      try {
        window.localStorage.setItem(key, JSON.stringify(resolved));
      } catch {
        /* storage unavailable: the value just won't persist */
      }
      window.dispatchEvent(new CustomEvent(EVENT, { detail: key }));
    },
    [key, initial],
  );

  const remove = useCallback(() => {
    try {
      window.localStorage.removeItem(key);
    } catch {
      /* ignore */
    }
    window.dispatchEvent(new CustomEvent(EVENT, { detail: key }));
  }, [key]);

  return [value, setValue, remove] as const;
}
