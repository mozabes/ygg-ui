// Theme-independent design tokens: sizing, type, motion, layering.
// Ported 1:1 from the former src/tokens/*.stylex.ts files (values unchanged).

export const spacing = {
  '3xSmall': '0.125rem',
  '2xSmall': '0.25rem',
  xSmall: '0.5rem',
  small: '0.75rem',
  medium: '1rem',
  large: '1.25rem',
  xLarge: '1.75rem',
  '2xLarge': '2.25rem',
  '3xLarge': '3rem',
  '4xLarge': '4.5rem',
};

// `system-ui` first: it resolves to whatever the host desktop considers its interface font,
// which is what makes a ygg window sit naturally next to native apps. No web font is
// downloaded — the library must not block first paint on a network request.
export const fontFamily = {
  sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, 'Noto Sans', sans-serif, 'Apple Color Emoji', 'Segoe UI Emoji'",
  serif: "Georgia, 'Times New Roman', serif",
  // Nerd Font variants first so code/table numerics match the terminal on an Omarchy desktop.
  mono: "'CaskaydiaMono Nerd Font', 'JetBrainsMono Nerd Font', ui-monospace, SFMono-Regular, Menlo, Consolas, 'Liberation Mono', monospace",
};

export const fontSize = {
  '2xSmall': '0.625rem',
  xSmall: '0.75rem',
  small: '0.875rem',
  medium: '1rem',
  large: '1.25rem',
  xLarge: '1.5rem',
  '2xLarge': '2rem',
  '3xLarge': '2.5rem',
  '4xLarge': '3.5rem',
};

export const fontWeight = {
  light: '300',
  normal: '400',
  /** The default emphasis step for UI chrome (buttons, labels, table headers). */
  medium: '500',
  semibold: '600',
  bold: '700',
  heavy: '800',
  black: '900',
};

export const letterSpacing = {
  denser: '-0.03em',
  dense: '-0.015em',
  normal: 'normal',
  loose: '0.075em',
  looser: '0.15em',
};

export const lineHeight = {
  /** Single-line controls only — buttons, badges, table cells. */
  denser: '1',
  /** Headings and other short, large-type runs. */
  dense: '1.25',
  /** Default for UI and body copy. */
  normal: '1.5',
  loose: '1.75',
  looser: '2',
};

export const borderRadius = {
  small: '0.1875rem',
  medium: '0.25rem',
  large: '0.5rem',
  xLarge: '1rem',
  circle: '50%',
  pill: '9999px',
};

export const transition = {
  xSlow: '1000ms',
  slow: '500ms',
  medium: '250ms',
  fast: '150ms',
  xFast: '50ms',
};

export const easing = {
  /** Every hover and fade. */
  standard: 'cubic-bezier(0.25, 0.1, 0.25, 1)',
};

export const focus = {
  /** Laid over a control that has keyboard focus. There are no focus rings. */
  wash: 'color-mix(in srgb, currentColor 14%, transparent)',
};

// Dialogs, menus, toasts and tooltips use the browser's top layer, above any z-index. This scale is
// for what sits in the page: sticky bars, and an app's own layers.
export const zIndex = {
  drawer: '700',
  dialog: '800',
  dropdown: '900',
  toast: '950',
  tooltip: '1000',
};

// Non-color parts of the former `input` token group (sizing is theme-independent;
// the color parts live per-theme in themes/*.ts under `inputColor`).
export const inputSizing = {
  heightSmall: '1.875rem',
  heightMedium: '2.5rem',
  heightLarge: '3.125rem',
  spacingSmall: '0.75rem',
  spacingMedium: '1rem',
  spacingLarge: '1.25rem',
  fontSizeSmall: '0.875rem',
  fontSizeMedium: '1rem',
  fontSizeLarge: '1.25rem',
  // Inputs and buttons follow the corner scale, so setting one radius rounds them too.
  borderRadiusSmall: 'var(--ygg-border-radius-medium)',
  borderRadiusMedium: 'var(--ygg-border-radius-medium)',
  borderRadiusLarge: 'var(--ygg-border-radius-medium)',
  borderWidth: '1px',
};
