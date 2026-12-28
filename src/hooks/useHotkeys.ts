import { useEffect } from 'react';
import { useLatest } from '../internal/useLatest';

export type HotkeyMap = Record<string, (event: KeyboardEvent) => void>;

const isMac = () => typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);

/**
 * Matches combos like "mod+k", "shift+?" or "escape". Multi-key sequences are not supported.
 * `mod` is Cmd on Apple platforms and Ctrl elsewhere.
 */
function matches(combo: string, e: KeyboardEvent): boolean {
  const parts = combo.toLowerCase().split('+').map((p) => p.trim());
  const key = parts.pop() ?? '';
  const want = { ctrl: false, meta: false, alt: false, shift: false };
  for (const p of parts) {
    if (p === 'mod') want[isMac() ? 'meta' : 'ctrl'] = true;
    else if (p === 'ctrl' || p === 'control') want.ctrl = true;
    else if (p === 'cmd' || p === 'meta') want.meta = true;
    else if (p === 'alt' || p === 'option') want.alt = true;
    else if (p === 'shift') want.shift = true;
  }
  const pressed = e.key.toLowerCase();
  const keyMatches = pressed === key || (key === 'esc' && pressed === 'escape') || (key === 'space' && pressed === ' ');
  // Shifted symbols ("?") already carry shift in e.key, so only letters must match without it: "mod+z" isn't Ctrl+Shift+Z.
  return (
    keyMatches &&
    e.ctrlKey === want.ctrl &&
    e.metaKey === want.meta &&
    e.altKey === want.alt &&
    (want.shift ? e.shiftKey : !(e.shiftKey && /^[a-z]$/.test(key)))
  );
}

/** Inputs you don't type letters into, and the keys they do use. */
const NON_TEXT = /^(range|checkbox|radio|button|submit|reset|color|file)$/;
const CONTROL_KEYS = /^( |Enter|Arrow.*|Home|End|Page.*)$/;

/** Whether this key belongs to the field it was pressed in. A slider keeps its arrows but not letters. */
function isTyping({ target, key }: KeyboardEvent) {
  const el = target as HTMLElement | null;
  if (!el) return false;
  if (el instanceof HTMLInputElement && NON_TEXT.test(el.type)) return CONTROL_KEYS.test(key);
  return el.isContentEditable || /^(input|textarea|select)$/i.test(el.tagName);
}

/**
 * Global keyboard shortcuts: `useHotkeys({ 'mod+k': openPalette, '?': showHelp })`.
 * Ignored while typing in a field (a slider or checkbox only keeps its own keys, such as the arrows) unless `allowInInputs` is set.
 */
export function useHotkeys(map: HotkeyMap, { enabled = true, allowInInputs = false } = {}) {
  const saved = useLatest(map);

  useEffect(() => {
    if (!enabled) return;
    const onKey = (e: KeyboardEvent) => {
      if (!allowInInputs && isTyping(e)) return;
      for (const [combo, handler] of Object.entries(saved.current)) {
        if (combo.split(',').some((c) => matches(c, e))) {
          e.preventDefault();
          handler(e);
          return;
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [enabled, allowInInputs, saved]);
}
