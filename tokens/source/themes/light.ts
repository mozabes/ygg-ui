import { defaultSemanticColors } from './dark';
import type { ThemeSource } from '../theme-types';
import { tintsFromRamps } from '../tints';

// Ported 1:1 from the former src/themes/light.stylex.ts overrides. Semantic color ramps are
// unchanged from dark (matches original library behavior) — only chrome tokens differ.
const lightBase: Omit<ThemeSource, 'tints'> = {
  name: 'light',
  colorScheme: 'light',
  semanticColors: defaultSemanticColors,
  shadow: {
    xSmall: '0 1px 2px hsl(0 0% 0% / 0.06)',
    small: '0 1px 2px hsl(0 0% 0% / 0.12)',
    medium: '0 2px 4px hsl(0 0% 0% / 0.12)',
    large: '0 2px 8px hsl(0 0% 0% / 0.12)',
    xLarge: '0 4px 16px hsl(0 0% 0% / 0.12)',
  },
  panel: {
    backgroundColor: 'hsl(0 0% 100%)',
    borderColor: 'hsl(240 5% 84%)',
    borderWidth: '1px',
  },
  surface: {
    baseColor: 'hsl(0 0% 100%)',
    raisedColor: 'hsl(240 5% 96%)',
    raisedColorHover: 'hsl(240 5% 90%)',
    overlayColor: 'hsl(0 0% 0% / 0.33)',
    borderSoftColor: 'hsl(240 6% 90%)',
  },
  inputColor: {
    backgroundColor: 'hsl(0 0% 100%)',
    backgroundColorHover: 'hsl(0 0% 100%)',
    backgroundColorFocus: 'hsl(0 0% 100%)',
    borderColor: 'hsl(240 5% 65%)',
    borderColorHover: 'hsl(240 4% 46%)',
    borderColorFocus: 'hsl(217 91% 60%)',
    color: 'hsl(240 6% 10%)',
    colorHover: 'hsl(240 6% 10%)',
    colorFocus: 'hsl(240 6% 10%)',
    placeholderColor: 'hsl(240 4% 46%)',
    filledBackgroundColor: 'hsl(240 6% 90%)',
    filledBackgroundColorHover: 'hsl(240 5% 84%)',
    focusRingColor: 'hsl(198 93% 60% / 0.33)',
    focusRingOffset: '0',
    labelColor: 'hsl(240 5% 20%)',
    helpTextColor: 'hsl(240 4% 36%)',
  },
  body: {
    backgroundColor: 'hsl(0 0% 100%)',
    color: 'hsl(240 6% 10%)',
  },
  text: {
    strong: 'hsl(240 8% 6%)',
    muted: 'hsl(240 4% 46%)',
    faint: 'hsl(240 5% 65%)',
    accent: 'hsl(201 96% 32%)',
  },
};

export const light: ThemeSource = {
  ...lightBase,
  tints: tintsFromRamps(lightBase.semanticColors, 'light', lightBase),
};
