/**
 * One colour in, a whole palette out.
 *
 * `accentVars('#e8452c')` returns the `--ygg-color-primary-50 … 950` custom properties for a ramp
 * built around that colour (500 is the colour itself; lighter steps mix in white, darker steps mix
 * in black, in OKLCH), and the tokens that have to stay readable on it: button labels, tinted text,
 * links and focused borders. Everything else names steps of that ramp, so it follows.
 *
 * ```tsx
 * <div className="ygg-accent" style={accentVars('#e8452c')}> … </div>   // a subtree
 *
 * // the whole page (no class needed). Custom properties need setProperty; Object.assign ignores them.
 * for (const [name, value] of Object.entries(accentVars('#e8452c'))) document.documentElement.style.setProperty(name, value);
 * ```
 *
 * On a subtree, add the `ygg-accent` class: the tinted surfaces are computed from the ramp where the theme
 * declares them, and the class re-computes them inside the subtree. (On `<html>`, the theme's own
 * declarations already see your override.) For a whole theme, use `defineTheme({ accent })`.
 *
 * It takes any CSS colour and works in light and dark themes. Bright accents get dark button labels
 * and dark ones light, always at 4.5:1 or better; text in the accent is darkened or lightened until
 * it reads on the page, keeping its hue.
 */

export const ACCENT_STEPS = ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'] as const;
export type AccentStep = (typeof ACCENT_STEPS)[number];

// How much of the accent each step keeps, and what it is mixed with.
const MIX: Record<AccentStep, [keep: number, into: 'white' | 'black' | null]> = {
  '50': [8, 'white'],
  '100': [16, 'white'],
  '200': [32, 'white'],
  '300': [52, 'white'],
  '400': [76, 'white'],
  '500': [100, null],
  '600': [84, 'black'],
  '700': [66, 'black'],
  '800': [50, 'black'],
  '900': [34, 'black'],
  '950': [22, 'black'],
};

/** The `color-mix()` expression for one step of the ramp built around `accent`. */
export function accentStep(accent: string, step: AccentStep): string {
  const [keep, into] = MIX[step];
  return into === null ? accent : `color-mix(in oklch, ${accent} ${keep}%, ${into})`;
}

// WCAG luminance is the Y of XYZ, which relative colour syntax can read. Black and white have the
// same contrast, 4.58:1, on a colour of luminance 0.179, so that is where the label flips.
const blackOrWhite = (on: string, flip = false) => {
  const y = `clamp(0, (${flip ? 'y - 0.179' : '0.179 - y'}) * 100000, 1)`;
  return `color(from ${on} xyz-d65 calc(${y} * 0.9505) calc(${y}) calc(${y} * 1.089))`;
};

/** A ramp step held to a lightness that reads on the theme's page: at most `dark` on light, at least `light` on dark. */
const readable = (role: string, dark: number, light: number) =>
  `light-dark(oklch(from var(--ygg-color-${role}-700) min(l, ${dark}) c h), oklch(from var(--ygg-color-${role}-400) max(l, ${light}) c h))`;

/**
 * CSS custom properties that re-colour `primary` from one accent. Spread into a `style` prop or
 * assign to an element's style. `role` re-colours another semantic ramp instead
 * (`success`, `warning`, `danger`, `info`); only `primary` takes links and focused borders with it.
 */
export function accentVars(accent: string, role: 'primary' | 'success' | 'warning' | 'danger' | 'info' = 'primary'): Record<string, string> {
  const vars: Record<string, string> = {};
  for (const step of ACCENT_STEPS) vars[`--ygg-color-${role}-${step}`] = accentStep(accent, step);
  vars[`--ygg-tint-${role}-foreground`] = readable(role, 0.45, 0.8);
  vars[`--ygg-tint-${role}-border`] = readable(role, 0.6, 0.65);
  if (role !== 'info') {
    const fill = `var(--ygg-fill-${role})`;
    vars[`--ygg-fill-${role}-label`] = blackOrWhite(fill);
    // Away from the label, so pressing a button never makes it harder to read.
    vars[`--ygg-fill-${role}-hover`] = `color-mix(in oklab, ${fill} 88%, ${blackOrWhite(fill, true)})`;
    vars[`--ygg-fill-${role}-active`] = `color-mix(in oklab, ${fill} 78%, ${blackOrWhite(fill, true)})`;
  }
  if (role === 'primary') {
    vars['--ygg-text-accent'] = readable(role, 0.48, 0.76);
    vars['--ygg-input-border-color-focus'] = readable(role, 0.6, 0.65);
  }
  return vars;
}
