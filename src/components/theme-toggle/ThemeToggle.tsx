import React, { useEffect, useState } from 'react';
import { Button } from '../button/Button';

const STORAGE_KEY = 'ygg-theme';

export interface ThemeToggleProps {
  themes?: string[];
  defaultTheme?: string;
  onChange?: (theme: string) => void;
  /** Element that carries the `ygg-theme-<name>` class. Default: <body>. */
  target?: 'body' | 'html';
  className?: string;
}

/** Cycles through theme classes (`ygg-theme-<name>`), persisted to localStorage. */
export function ThemeToggle({ themes = ['dark', 'light'], defaultTheme, onChange, target = 'body', className }: ThemeToggleProps) {
  const [theme, setTheme] = useState(() => {
    let stored: string | null = null;
    try {
      stored = typeof window === 'undefined' ? null : window.localStorage.getItem(STORAGE_KEY);
    } catch {
      /* storage unavailable */
    }
    return stored ?? defaultTheme ?? themes[0];
  });

  useEffect(() => {
    const el = target === 'html' ? document.documentElement : document.body;
    el.classList.remove(...themes.map((t) => `ygg-theme-${t}`));
    el.classList.add(`ygg-theme-${theme}`);
    try {
      window.localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      /* storage unavailable */
    }
    onChange?.(theme);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [theme, target]);

  return (
    <Button
      size="small"
      variant="neutral"
      circle
      className={className}
      onClick={() => setTheme(themes[(themes.indexOf(theme) + 1) % themes.length])}
      aria-label={`Switch theme (current: ${theme})`}
    >
      {theme.charAt(0).toUpperCase()}
    </Button>
  );
}
