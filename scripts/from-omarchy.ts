import { generateNeutralRamp, generateRamp } from './ramp';
import type { OmarchySource } from '../tokens/source/omarchy-types';
import type { ThemeSource } from '../tokens/source/theme-types';
import { tintsFromRamps } from '../tokens/source/tints';
import { dark } from '../tokens/source/themes/dark';

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * `color`, lightened toward `toward` only as far as it takes to be readable (4.5:1) on `on`. A terminal
 * palette's greys are for its own background, and are too dim for small text on a panel.
 */
function readable(color: string, toward: string, on: string) {
  const mix = (t: number) => `#${[1, 3, 5].map((i) => Math.round(parseInt(color.slice(i, i + 2), 16) * (1 - t) + parseInt(toward.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('')}`;
  for (let t = 0; t < 1; t += 0.05) {
    const [a, b] = [luminance(mix(t)), luminance(on)];
    if ((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) >= 4.5) return mix(t);
  }
  return toward;
}

/**
 * Maps an Omarchy `colors.toml`-shaped palette (16 ANSI colors + accent/fg/bg/cursor/selection)
 * onto a full ygg-ui ThemeSource: role colors via generateRamp() from the matching swatch,
 * neutral via generateNeutralRamp(background, foreground), chrome tokens derived from
 * background/foreground/color0/color7/color8/accent. Omarchy themes are desktop dark themes,
 * so shadow depth is borrowed from the built-in `dark` theme rather than re-derived.
 */
export function fromOmarchy(source: OmarchySource): ThemeSource {
  const muted = readable(source.color7, source.foreground, source.color0);
  const faint = readable(source.color8, source.foreground, source.background);
  const base: Omit<ThemeSource, 'tints'> = {
    name: source.slug,
    colorScheme: 'dark',
    semanticColors: {
      primary: generateRamp(source.accent),
      danger: generateRamp(source.color1),
      success: generateRamp(source.color2),
      warning: generateRamp(source.color3),
      info: generateRamp(source.color6 || source.color4),
      neutral: generateNeutralRamp(source.background, source.foreground),
    },
    fill: { rest: '600', hover: '500', active: '700', label: '50' },
    spectrum: {
      coral: source.color1,
      amber: source.color3,
      mint: source.color2,
      sky: source.color6 || source.color4,
      violet: source.color5 || source.accent,
    },
    solid: {
      coral: source.color1,
      amber: source.color3,
      mint: source.color2,
      sky: source.color6 || source.color4,
      violet: source.color5 || source.accent,
      label: source.background,
    },
    shadow: dark.shadow,
    panel: {
      backgroundColor: source.color0,
      borderColor: source.color8,
      borderWidth: '1px',
    },
    surface: {
      baseColor: source.background,
      raisedColor: source.color8,
      raisedColorHover: `color-mix(in oklch, ${source.color8} 82%, ${source.foreground})`,
      overlayColor: 'hsl(0 0% 0% / 0.43)',
      borderSoftColor: source.color0,
    },
    inputColor: {
      backgroundColor: source.color0,
      backgroundColorHover: source.color8,
      borderColor: source.color8,
      borderColorHover: source.color7,
      borderColorFocus: source.accent,
      color: source.foreground,
      placeholderColor: muted,
      labelColor: source.foreground,
      helpTextColor: muted,
    },
    body: {
      backgroundColor: source.background,
      color: source.foreground,
    },
    text: {
      // color15 is the terminal's bright-white; foreground is its normal text.
      strong: source.color15 || source.foreground,
      muted,
      faint,
      accent: source.accent,
    },
  };

  // Omarchy palettes are desktop dark themes, so the dark tint formula applies.
  return { ...base, tints: tintsFromRamps(base.semanticColors, 'dark', base) };
}
