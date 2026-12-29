import React, { useEffect, useState } from 'react';
import { Button } from '../button/Button';
import { MoonIcon, SunIcon } from '../icon/Icon';

export interface ThemeToggleProps {
  /** Theme names it steps through: `dark` sets the class `ygg-theme-dark`. */
  themes?: string[];
  /**
   * Add an "auto" choice to the cycle: no theme class, so the page follows the system's
   * `prefers-color-scheme` (light gets the light theme, otherwise dark). Default false.
   */
  auto?: boolean;
  /** Theme before the visitor has chosen. Default: the first. */
  defaultTheme?: string;
  /**
   * localStorage key the choice is saved under. Default `ygg-theme`. Sites on one origin (GitHub
   * Pages project sites, for one) share storage: give each its own key or they share a theme.
   */
  storageKey?: string;
  /** Fires with the theme name. */
  onChange?: (theme: string) => void;
  /** Element that carries the `ygg-theme-<name>` class. Default: <body>. Prefer `html`, so the page background follows too. */
  target?: 'body' | 'html';
  className?: string;
}

/** Cycles through theme classes (`ygg-theme-<name>`), persisted to localStorage. */
export function ThemeToggle({ themes: themeList = ['dark', 'light'], auto = false, defaultTheme, storageKey = 'ygg-theme', onChange, target = 'body', className }: ThemeToggleProps) {
  const themes = auto ? [...themeList, 'auto'] : themeList;
  const [theme, setTheme] = useState(() => {
    let stored: string | null = null;
    try {
      stored = typeof window === 'undefined' ? null : window.localStorage.getItem(storageKey);
    } catch {
      /* storage unavailable */
    }
    return stored && themes.includes(stored) ? stored : (defaultTheme ?? themes[0]);
  });

  useEffect(() => {
    const el = target === 'html' ? document.documentElement : document.body;
    el.classList.remove(...themes.map((t) => `ygg-theme-${t}`));
    if (theme !== 'auto') el.classList.add(`ygg-theme-${theme}`);
    try {
      window.localStorage.setItem(storageKey, theme);
    } catch {
      /* storage unavailable */
    }
    onChange?.(theme);
    // oxlint-disable-next-line react/exhaustive-deps
  }, [theme, target]);

  return (
    <Button
      data-slot="theme-toggle"
      size="small"
      variant="neutral"
      circle
      className={className}
      onClick={() => setTheme(themes[(themes.indexOf(theme) + 1) % themes.length])}
      aria-label={`Switch theme (current: ${theme})`}
    >
      {/* Icons for the built-in pair; other themes and "auto" show their initial. */}
      {theme === 'dark' ? <MoonIcon /> : theme === 'light' ? <SunIcon /> : theme.charAt(0).toUpperCase()}
    </Button>
  );
}
