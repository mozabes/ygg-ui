import { useEffect, useState, type RefObject } from 'react';

/**
 * Whether an element is drawn in a dark colour scheme: its computed `color-scheme`, which every theme
 * sets, falling back to the OS preference when the scheme allows both. Re-checks whenever a theme
 * class or style changes anywhere in the document, or the OS preference flips. One observer serves
 * every subscriber.
 */
const listeners = new Set<() => void>();
let observer: MutationObserver | null = null;
let media: MediaQueryList | null = null;
const notify = () => listeners.forEach((l) => l());

function subscribe(l: () => void) {
  listeners.add(l);
  if (!observer) {
    observer = new MutationObserver(notify);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'style', 'data-theme'], subtree: true });
    media = window.matchMedia('(prefers-color-scheme: dark)');
    media.addEventListener('change', notify);
  }
  return () => {
    listeners.delete(l);
    if (listeners.size === 0) {
      observer?.disconnect();
      media?.removeEventListener('change', notify);
      observer = null;
      media = null;
    }
  };
}

export function isDarkScheme(el: Element): boolean {
  const scheme = getComputedStyle(el).colorScheme;
  if (/\bdark\b/.test(scheme) && !/\blight\b/.test(scheme)) return true;
  if (/\blight\b/.test(scheme) && !/\bdark\b/.test(scheme)) return false;
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

/** Tracks `isDarkScheme` for `ref`'s element. Only subscribes while `active`. */
export function useDarkScheme(ref: RefObject<Element | null>, active: boolean): boolean {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    if (!active) return;
    const check = () => {
      if (ref.current) setDark(isDarkScheme(ref.current));
    };
    check();
    return subscribe(check);
  }, [ref, active]);
  return dark;
}
