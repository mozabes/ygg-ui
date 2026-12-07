import { generateNeutralRamp, generateRamp } from './ramp';
import type { OmarchySource } from '../tokens/source/omarchy-types';
import type { ThemeSource } from '../tokens/source/theme-types';
import { tintsFromRamps } from '../tokens/source/tints';
import { dark } from '../tokens/source/themes/dark';

/**
 * Maps an Omarchy `colors.toml`-shaped palette (16 ANSI colors + accent/fg/bg/cursor/selection)
 * onto a full ygg-ui ThemeSource: role colors via generateRamp() from the matching swatch,
 * neutral via generateNeutralRamp(background, foreground), chrome tokens derived from
 * background/foreground/color0/color7/color8/accent. Omarchy themes are desktop dark themes,
 * so shadow depth is borrowed from the built-in `dark` theme rather than re-derived.
 */
export function fromOmarchy(source: OmarchySource): ThemeSource {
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
      backgroundColorFocus: source.color0,
      borderColor: source.color8,
      borderColorHover: source.color7,
      borderColorFocus: source.accent,
      color: source.foreground,
      colorHover: source.foreground,
      colorFocus: source.foreground,
      placeholderColor: source.color7,
      filledBackgroundColor: source.color0,
      filledBackgroundColorHover: source.color8,
      focusRingColor: `color-mix(in oklch, ${source.accent} 33%, transparent)`,
      focusRingOffset: '0',
      labelColor: source.foreground,
      helpTextColor: source.color7,
    },
    body: {
      backgroundColor: source.background,
      color: source.foreground,
    },
    text: {
      // color15 is the terminal's bright-white; foreground is its normal text.
      strong: source.color15 || source.foreground,
      muted: source.color7,
      faint: source.color8,
      accent: source.accent,
    },
  };

  // Omarchy palettes are desktop dark themes, so the dark tint formula applies.
  return { ...base, tints: tintsFromRamps(base.semanticColors, 'dark', base) };
}
