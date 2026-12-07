import { amber, chalk, charcoal, coral, mint, sky, spectrumDark } from './bifrost';
import type { SemanticColors, ThemeSource } from '../theme-types';
import { tintsFromRamps } from '../tints';

const darkSemanticColors: SemanticColors = {
  primary: chalk,
  success: mint,
  warning: amber,
  danger: coral,
  neutral: charcoal,
  info: sky,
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
  // Bright fills with near-black labels.
  fill: { rest: '400', hover: '300', active: '500', label: '950' },
  spectrum: spectrumDark,
  solid: { ...spectrumDark, label: '#121216' },
  panel: {
    backgroundColor: '#1b1b21',
    borderColor: '#2e2e37',
    borderWidth: '1px',
  },
  // The elevation ladder: page -> panel -> raised.
  surface: {
    baseColor: '#121216',
    raisedColor: '#26262e',
    raisedColorHover: '#34343e',
    overlayColor: 'hsl(240 14% 3% / 0.65)',
    borderSoftColor: '#26262e',
  },
  inputColor: {
    backgroundColor: '#17171c',
    backgroundColorHover: '#1f1f26',
    backgroundColorFocus: '#17171c',
    borderColor: '#3a3a45',
    borderColorHover: '#55555f',
    borderColorFocus: '#4cc9f0',
    color: '#f4f4f6',
    colorHover: '#f4f4f6',
    colorFocus: '#f4f4f6',
    placeholderColor: '#87878f',
    filledBackgroundColor: '#1f1f26',
    filledBackgroundColorHover: '#26262e',
    focusRingColor: 'rgb(76 201 240 / 0.45)',
    focusRingOffset: '0',
    labelColor: '#e4e4ea',
    helpTextColor: '#a2a2b0',
  },
  body: {
    backgroundColor: '#121216',
    color: '#e4e4ea',
  },
  text: {
    strong: '#f4f4f6',
    muted: '#a2a2b0',
    faint: '#87878f',
    accent: '#4cc9f0',
  },
};

// Tints are derived from the ramps and chrome above rather than hand-written, so they can
// never drift out of step with them.
export const dark: ThemeSource = {
  ...darkBase,
  tints: tintsFromRamps(darkBase.semanticColors, 'dark', darkBase),
};
