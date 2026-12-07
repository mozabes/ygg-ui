/**
 * One colour in, a whole palette out.
 *
 * `accentVars('#e8452c')` returns the `--ygg-color-primary-50 … 950` custom properties for a ramp
 * built around that colour (500 is the colour itself; lighter steps mix in white, darker steps mix
 * in black, in OKLCH). The status tints, buttons, focus rings and links all name steps of that ramp,
 * so overriding the ramp re-colours all of them together and nothing is left with a mismatched tint.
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
 * declarations already see your override.)
 *
 * The same thing in plain CSS, no JavaScript: set `--accent` and paste the steps (see the Theming story).
 * It works with any CSS colour and nothing else. The result is a starting point: a very light or very
 * saturated accent can leave the 700 step (used for tinted text on light themes) short of 4.5:1 contrast
 * on its tint, so check it, or override a step by hand.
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

/**
 * CSS custom properties that re-colour `primary` from one accent. Spread into a `style` prop or
 * assign to an element's style. `role` re-colours another semantic ramp instead
 * (`success`, `warning`, `danger`, `info`).
 */
export function accentVars(accent: string, role: 'primary' | 'success' | 'warning' | 'danger' | 'info' = 'primary'): Record<string, string> {
  const vars: Record<string, string> = {};
  for (const step of ACCENT_STEPS) vars[`--ygg-color-${role}-${step}`] = accentStep(accent, step);
  return vars;
}
