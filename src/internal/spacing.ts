/** The spacing scale shared by Stack, Grid, Row and friends. */
export type Spacing = 'none' | '3xSmall' | '2xSmall' | 'xSmall' | 'small' | 'medium' | 'large' | 'xLarge' | '2xLarge' | '3xLarge' | '4xLarge';

/** `'xSmall'` → `var(--ygg-spacing-x-small)`; `'none'` → `0`. */
export function spacing(s: Spacing): string {
  if (s === 'none') return '0';
  return `var(--ygg-spacing-${s.replace(/([A-Z])/g, '-$1').toLowerCase()})`;
}
