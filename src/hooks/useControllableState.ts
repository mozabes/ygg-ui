import { useCallback, useRef, useState } from 'react';

interface Options<T> {
  /** Controlled value. When defined, the component never changes it on its own. */
  value?: T;
  /** Starting value when uncontrolled. */
  defaultValue: T;
  /** Fires on every change, controlled or not. */
  onChange?: (value: T) => void;
}

/**
 * State that can be either controlled (`value` + `onChange`) or uncontrolled (`defaultValue`),
 * so every component supports both without repeating the bookkeeping.
 */
export function useControllableState<T>({ value, defaultValue, onChange }: Options<T>) {
  const [internal, setInternal] = useState(defaultValue);
  const isControlled = value !== undefined;
  const current = isControlled ? value : internal;

  // Read the latest value and callback from refs so `setValue` can stay stable.
  const latest = useRef({ current, isControlled, onChange });
  latest.current = { current, isControlled, onChange };

  const setValue = useCallback((next: T | ((prev: T) => T)) => {
    const { current: prev, isControlled: controlled, onChange: cb } = latest.current;
    const resolved = typeof next === 'function' ? (next as (prev: T) => T)(prev) : next;
    if (Object.is(resolved, prev)) return;
    if (!controlled) setInternal(resolved);
    cb?.(resolved);
  }, []);

  return [current, setValue] as const;
}
