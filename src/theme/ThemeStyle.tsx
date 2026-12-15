import type { Theme } from './defineTheme';

/**
 * Applies a `defineTheme()` theme to the page. Render it once, at the root. To ship a stylesheet
 * instead, write `theme.css` to a file in a build script and import that.
 */
export function ThemeStyle({
  theme,
}: {
  /** What `defineTheme()` returned. */
  theme: Theme;
}) {
  return <style data-ygg-theme="">{theme.css}</style>;
}
