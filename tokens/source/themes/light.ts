import { amberLight, charcoal, coral, ink, mint, sky, spectrumDark, spectrumLight } from './bifrost';
import type { ThemeSource } from '../theme-types';
import { tintsFromRamps } from '../tints';

const lightBase: Omit<ThemeSource, 'tints'> = {
  name: 'light',
  colorScheme: 'light',
  semanticColors: { primary: ink, success: mint, warning: amberLight, danger: coral, neutral: charcoal, info: sky },
  // Deep fills with light labels; hover goes deeper still.
  fill: { rest: '600', hover: '700', active: '800', label: '50' },
  // Warning is the exception: bright yellow under a dark label.
  fillByRole: { warning: { rest: '400', hover: '300', active: '500', label: '950' } },
  spectrum: spectrumLight,
  solid: { ...spectrumDark, label: '#121216' },
  shadow: {
    xSmall: '0 1px 2px hsl(0 0% 0% / 0.06)',
    small: '0 1px 2px hsl(0 0% 0% / 0.12)',
    medium: '0 2px 4px hsl(0 0% 0% / 0.12)',
    large: '0 2px 8px hsl(0 0% 0% / 0.12)',
    xLarge: '0 4px 16px hsl(0 0% 0% / 0.12)',
  },
  panel: {
    backgroundColor: '#ffffff',
    borderColor: '#d8d8e0',
    borderWidth: '1px',
  },
  surface: {
    baseColor: '#fafafc',
    raisedColor: '#f0f0f4',
    raisedColorHover: '#e6e6ec',
    overlayColor: 'rgb(18 18 22 / 0.35)',
    borderSoftColor: '#e8e8ee',
  },
  inputColor: {
    backgroundColor: '#ffffff',
    backgroundColorHover: '#ffffff',
    backgroundColorFocus: '#ffffff',
    borderColor: '#b9b9c4',
    borderColorHover: '#87878f',
    borderColorFocus: '#007693',
    color: '#1b1b21',
    colorHover: '#1b1b21',
    colorFocus: '#1b1b21',
    placeholderColor: '#6e6e7a',
    filledBackgroundColor: '#e8e8ee',
    filledBackgroundColorHover: '#d8d8e0',
    focusRingColor: 'rgb(0 152 188 / 0.35)',
    focusRingOffset: '0',
    labelColor: '#2e2e37',
    helpTextColor: '#55555f',
  },
  body: {
    backgroundColor: '#fafafc',
    color: '#1b1b21',
  },
  text: {
    strong: '#121216',
    muted: '#55555f',
    faint: '#6e6e7a',
    accent: '#006078',
  },
};

export const light: ThemeSource = {
  ...lightBase,
  tints: tintsFromRamps(lightBase.semanticColors, 'light', lightBase),
};
