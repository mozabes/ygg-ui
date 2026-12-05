import { primitiveColors } from '../primitives';
import type { SemanticColors, ThemeSource } from '../theme-types';
import { tintsFromRamps } from '../tints';

// Semantic ramps ported 1:1 from the former src/tokens/colors.stylex.ts `semanticColors`.
// Shared by dark + light — only "chrome" (shadow/panel/surface/input/body) differs between
// them in the original library. `info` is a new role (not in the original lib) added per the
// primary/success/warning/danger/info/neutral role-mapping used for Omarchy-derived themes;
// defaulted to the `teal` primitive so it reads distinctly from `primary` (sky-derived).
export const defaultSemanticColors: SemanticColors = {
  primary: {
    '50': 'hsl(204 100% 97%)', '100': 'hsl(204 94% 94%)', '200': 'hsl(201 94% 86%)',
    '300': 'hsl(199 95% 74%)', '400': 'hsl(198 93% 60%)', '500': 'hsl(199 89% 48%)',
    '600': 'hsl(200 98% 39%)', '700': 'hsl(201 96% 32%)', '800': 'hsl(201 90% 27%)',
    '900': 'hsl(202 80% 24%)', '950': 'hsl(204 80% 16%)',
  },
  // Green rather than emerald, to match the dark theme's limier success.
  success: primitiveColors.green,
  warning: {
    '50': 'hsl(55 92% 95%)', '100': 'hsl(55 97% 88%)', '200': 'hsl(53 98% 77%)',
    '300': 'hsl(50 98% 64%)', '400': 'hsl(48 96% 53%)', '500': 'hsl(45 93% 47%)',
    '600': 'hsl(41 96% 40%)', '700': 'hsl(35 92% 33%)', '800': 'hsl(32 81% 29%)',
    '900': 'hsl(28 73% 26%)', '950': 'hsl(26 83% 14%)',
  },
  danger: {
    '50': 'hsl(0 86% 97%)', '100': 'hsl(0 93% 94%)', '200': 'hsl(0 96% 89%)',
    '300': 'hsl(0 94% 82%)', '400': 'hsl(0 91% 71%)', '500': 'hsl(0 84% 60%)',
    '600': 'hsl(0 72% 51%)', '700': 'hsl(0 74% 42%)', '800': 'hsl(0 70% 35%)',
    '900': 'hsl(0 63% 31%)', '950': 'hsl(0 75% 15%)',
  },
  neutral: {
    '50': 'hsl(240 5% 96%)', '100': 'hsl(240 6% 90%)', '200': 'hsl(240 5% 84%)',
    '300': 'hsl(240 5% 65%)', '400': 'hsl(240 4% 46%)', '500': 'hsl(240 4% 36%)',
    '600': 'hsl(240 5% 26%)', '700': 'hsl(240 5% 20%)', '800': 'hsl(240 4% 16%)',
    '900': 'hsl(240 6% 10%)', '950': 'hsl(240 8% 6%)',
  },
  info: primitiveColors.teal,
};

// Dark-specific ramps. Vivid (roughly 75-90% saturation across the 300-700 band the components
// paint with) but each hue is nudged off the pure primary so neon is avoided: blue is cyan,
// green is a pastel neon lime, warning a clean (non-ochre) yellow, and info sits at teal to stay distinct from primary. Tints and filled-tier labels are derived from these with
// contrast checks, so readability doesn't depend on the exact steps.
const darkSemanticColors: SemanticColors = {
  primary: {
    '50': 'hsl(186 100% 94%)', '100': 'hsl(187 96% 87%)', '200': 'hsl(188 94% 77%)',
    '300': 'hsl(189 92% 66%)', '400': 'hsl(190 90% 56%)', '500': 'hsl(191 92% 46%)',
    '600': 'hsl(193 94% 38%)', '700': 'hsl(194 90% 31%)', '800': 'hsl(196 82% 25%)',
    '900': 'hsl(198 74% 19%)', '950': 'hsl(200 70% 12%)',
  },
  success: {
    '50': 'hsl(90 100% 94%)', '100': 'hsl(91 96% 87%)', '200': 'hsl(92 94% 79%)',
    '300': 'hsl(93 90% 70%)', '400': 'hsl(94 86% 61%)', '500': 'hsl(95 76% 50%)',
    '600': 'hsl(97 72% 39%)', '700': 'hsl(99 68% 30%)', '800': 'hsl(101 62% 23%)',
    '900': 'hsl(103 56% 18%)', '950': 'hsl(105 56% 10%)',
  },
  warning: {
    '50': 'hsl(58 100% 93%)', '100': 'hsl(57 100% 85%)', '200': 'hsl(57 100% 76%)',
    '300': 'hsl(56 100% 67%)', '400': 'hsl(55 98% 59%)', '500': 'hsl(54 94% 50%)',
    '600': 'hsl(52 90% 41%)', '700': 'hsl(50 86% 33%)', '800': 'hsl(48 80% 26%)',
    '900': 'hsl(46 74% 20%)', '950': 'hsl(44 72% 11%)',
  },
  danger: {
    '50': 'hsl(0 100% 96%)', '100': 'hsl(358 96% 91%)', '200': 'hsl(357 92% 83%)',
    '300': 'hsl(356 90% 73%)', '400': 'hsl(355 86% 64%)', '500': 'hsl(354 80% 56%)',
    '600': 'hsl(352 74% 47%)', '700': 'hsl(351 70% 38%)', '800': 'hsl(350 66% 30%)',
    '900': 'hsl(349 62% 24%)', '950': 'hsl(348 62% 14%)',
  },
  // Slightly warmer/less blue than the old 240 hue, and with a wider dark end so the
  // surface ladder below has distinct steps to draw from.
  neutral: {
    '50': 'hsl(220 14% 96%)', '100': 'hsl(220 12% 90%)', '200': 'hsl(220 10% 82%)',
    '300': 'hsl(220 8% 66%)', '400': 'hsl(220 7% 54%)', '500': 'hsl(220 7% 38%)',
    '600': 'hsl(220 8% 29%)', '700': 'hsl(220 9% 22%)', '800': 'hsl(220 10% 16%)',
    '900': 'hsl(220 12% 11%)', '950': 'hsl(220 14% 7%)',
  },
  info: {
    '50': 'hsl(166 80% 93%)', '100': 'hsl(166 74% 84%)', '200': 'hsl(167 68% 72%)',
    '300': 'hsl(168 64% 59%)', '400': 'hsl(168 62% 47%)', '500': 'hsl(169 68% 38%)',
    '600': 'hsl(170 74% 30%)', '700': 'hsl(171 72% 24%)', '800': 'hsl(172 66% 20%)',
    '900': 'hsl(173 60% 16%)', '950': 'hsl(175 60% 10%)',
  },
};

const darkBase: Omit<ThemeSource, 'tints'> = {
  name: 'dark',
  colorScheme: 'dark',
  semanticColors: darkSemanticColors,
  // On a dark page a 2-4px shadow at 24% opacity is invisible — the old scale produced no
  // readable elevation at all. Dark elevation has to come mostly from the surface step
  // (see `surface` below), with shadows widened and negative-spread so they read as depth
  // rather than as a grey outline.
  shadow: {
    xSmall: '0 1px 2px hsl(220 24% 2% / 0.4)',
    small: '0 1px 3px hsl(220 24% 2% / 0.5), 0 1px 2px -1px hsl(220 24% 2% / 0.4)',
    medium: '0 4px 8px -2px hsl(220 24% 2% / 0.5), 0 2px 4px -2px hsl(220 24% 2% / 0.4)',
    large: '0 12px 20px -6px hsl(220 24% 2% / 0.55), 0 4px 8px -4px hsl(220 24% 2% / 0.45)',
    xLarge: '0 24px 40px -12px hsl(220 24% 2% / 0.65), 0 8px 16px -8px hsl(220 24% 2% / 0.5)',
  },
  panel: {
    backgroundColor: 'hsl(220 12% 11%)',
    borderColor: 'hsl(220 10% 19%)',
    borderWidth: '1px',
  },
  // The elevation ladder: 7% page -> 11% panel -> 14% raised. Each step is a visible ~3-4%
  // lightness lift, which is what actually separates a card from the page on dark.
  surface: {
    baseColor: 'hsl(220 14% 7%)',
    raisedColor: 'hsl(220 11% 14%)',
    raisedColorHover: 'hsl(220 10% 19%)',
    overlayColor: 'hsl(220 24% 3% / 0.6)',
    borderSoftColor: 'hsl(220 10% 15%)',
  },
  inputColor: {
    backgroundColor: 'hsl(220 12% 12%)',
    backgroundColorHover: 'hsl(220 11% 15%)',
    backgroundColorFocus: 'hsl(220 12% 12%)',
    borderColor: 'hsl(220 10% 22%)',
    borderColorHover: 'hsl(220 8% 30%)',
    borderColorFocus: 'hsl(214 60% 51%)',
    color: 'hsl(220 14% 96%)',
    colorHover: 'hsl(220 14% 96%)',
    colorFocus: 'hsl(220 14% 96%)',
    placeholderColor: 'hsl(220 7% 55%)',
    filledBackgroundColor: 'hsl(220 12% 12%)',
    filledBackgroundColorHover: 'hsl(220 11% 15%)',
    focusRingColor: 'hsl(214 60% 51% / 0.4)',
    focusRingOffset: '0',
    labelColor: 'hsl(220 10% 84%)',
    helpTextColor: 'hsl(220 8% 62%)',
  },
  body: {
    backgroundColor: 'hsl(220 14% 7%)',
    color: 'hsl(220 10% 86%)',
  },
  text: {
    strong: 'hsl(220 14% 96%)',
    muted: 'hsl(220 8% 62%)',
    faint: 'hsl(220 7% 55%)',
    accent: 'hsl(212 76% 71%)',
  },
};

// Tints are derived from the ramps and chrome above rather than hand-written, so they can
// never drift out of step with them.
export const dark: ThemeSource = {
  ...darkBase,
  tints: tintsFromRamps(darkBase.semanticColors, 'dark', darkBase),
};
