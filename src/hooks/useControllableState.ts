import { useCallback, useInsertionEffect, useRef, useState } from 'react';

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
  const latest = useRef({ current, rendered: current, isControlled, onChange });
  useInsertionEffect(() => {
    latest.current = { current, rendered: current, isControlled, onChange };
  });

  const setValue = useCallback((next: T | ((prev: T) => T)) => {
    const state = latest.current;
    const { current: prev, isControlled: controlled, onChange: cb } = state;
    const resolved = typeof next === 'function' ? (next as (prev: T) => T)(prev) : next;
    if (Object.is(resolved, prev)) return;
    // A second update in the same handler builds on this one, before any re-render.
    state.current = resolved;
    if (!controlled) setInternal(resolved);
    // The owner may ignore the change; then nothing re-renders and the rendered value still stands.
    else queueMicrotask(() => { state.current = state.rendered; });
    cb?.(resolved);
  }, []);

  return [current, setValue] as const;
}
