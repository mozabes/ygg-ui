import { clampChroma, converter, formatHex } from 'culori';
import type { ColorRamp } from '../tokens/source/primitives';

const toOklch = converter('oklch');

const STEPS = ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'] as const;

// Target OKLCH lightness per step, light → dark (matches the hand-authored ramps in
// tokens/source/primitives.ts closely enough to look native next to them).
const LIGHTNESS: Record<(typeof STEPS)[number], number> = {
  '50': 0.97, '100': 0.93, '200': 0.87, '300': 0.78, '400': 0.68,
  '500': 0.58, '600': 0.48, '700': 0.4, '800': 0.32, '900': 0.26, '950': 0.16,
};

/**
 * Generate a perceptually-uniform 50→950 tint/shade ramp from a single swatch, in OKLCH.
 * The input color is preserved exactly at "500" (so an Omarchy accent swatch round-trips
 * losslessly); the other ten steps are shifted around it using the same relative lightness
 * curve as the hand-authored ramps in tokens/source/primitives.ts. Hue is held constant;
 * chroma is tapered toward the extremes and clamped into sRGB gamut per step.
 */
export function generateRamp(baseHex: string): ColorRamp {
  const base = toOklch(baseHex);
  const hue = base.h ?? 0;
  const baseChroma = base.c ?? 0;
  const shift = base.l - LIGHTNESS['500'];
  const LMIN = 0.04;
  const LMAX = 0.99;

  const ramp = {} as ColorRamp;
  ramp['500'] = baseHex;
  for (const step of STEPS) {
    if (step === '500') continue;
    // Taper the shift toward zero as a step nears the gamut boundary, so an anchor that's
    // already very light/dark doesn't pile several steps up against white/black.
    const headroom = shift >= 0
      ? (LMAX - LIGHTNESS[step]) / (LMAX - LIGHTNESS['500'])
      : (LIGHTNESS[step] - LMIN) / (LIGHTNESS['500'] - LMIN);
    const l = Math.min(Math.max(LIGHTNESS[step] + shift * Math.max(headroom, 0), LMIN), LMAX);
    const taper = Math.max(1 - Math.abs(LIGHTNESS[step] - 0.58) * 0.7, 0.4);
    const c = baseChroma * taper;
    const clamped = clampChroma({ mode: 'oklch', l, c, h: hue }, 'oklch', 'rgb');
    ramp[step] = formatHex(clamped);
  }
  return ramp;
}

/** Interpolated neutral ramp spanning a theme's background → foreground (not a single anchor). */
export function generateNeutralRamp(backgroundHex: string, foregroundHex: string): ColorRamp {
  const bg = toOklch(backgroundHex);
  const fg = toOklch(foregroundHex);
  const hue = fg.h ?? bg.h ?? 0;
  const chroma = ((fg.c ?? 0) + (bg.c ?? 0)) / 2;

  const ramp = {} as ColorRamp;
  STEPS.forEach((step, i) => {
    const t = i / (STEPS.length - 1);
    const l = fg.l + (bg.l - fg.l) * t;
    const clamped = clampChroma({ mode: 'oklch', l, c: chroma, h: hue }, 'oklch', 'rgb');
    ramp[step] = formatHex(clamped);
  });
  return ramp;
}
