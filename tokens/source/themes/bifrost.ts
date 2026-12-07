// Bifrost: the palette behind the default `dark` and `light` themes. Charcoal chrome, a chalk (dark)
// or ink (light) primary, and a five-colour spectrum that also supplies the status roles.
// In every chromatic ramp, 400 is the spectrum colour itself (the dark theme's fill) and 600 is
// deep enough to carry a light label (the light theme's fill).
import type { ColorRamp } from '../primitives';
import type { Spectrum } from '../theme-types';

export const coral: ColorRamp = {
    '50': '#fff2f3', '100': '#ffe4e4', '200': '#ffced0', '300': '#fb838d',
    '400': '#ff5d73', '500': '#e6455f', '600': '#bb2946', '700': '#9b2038',
    '800': '#7b1b2d', '900': '#5c1521', '950': '#370a11',
  };

export const amber: ColorRamp = {
    '50': '#fcf5e8', '100': '#f8eacd', '200': '#f4d9a3', '300': '#f8ce77',
    '400': '#ffc53d', '500': '#e7ae15', '600': '#876400', '700': '#6f5100',
    '800': '#594100', '900': '#422f00', '950': '#271b00',
  };

/**
 * Amber for light themes. A yellow dark enough to read on white turns olive-brown, so this ramp
 * bends towards orange as it deepens and keeps yellow for the fills, which carry a dark label.
 */
export const amberLight: ColorRamp = {
    '50': '#fff9eb', '100': '#fff1cc', '200': '#ffe39a', '300': '#ffd466',
    '400': '#ffc53d', '500': '#f9a50b', '600': '#b54800', '700': '#963b00',
    '800': '#782f00', '900': '#5a2300', '950': '#2b1400',
  };

export const mint: ColorRamp = {
    '50': '#eef9f1', '100': '#daf2e1', '200': '#bce9ca', '300': '#a0e8b8',
    '400': '#7be0a0', '500': '#64c98a', '600': '#1a7e49', '700': '#12673b',
    '800': '#12522f', '900': '#0e3d22', '950': '#072312',
  };

export const sky: ColorRamp = {
    '50': '#ecf8fd', '100': '#d5f0fb', '200': '#b3e6f9', '300': '#83d6f2',
    '400': '#4cc9f0', '500': '#2eb2d9', '600': '#007693', '700': '#006078',
    '800': '#004d61', '900': '#003949', '950': '#00212b',
  };

export const violet: ColorRamp = {
    '50': '#f7f4ff', '100': '#ede7ff', '200': '#e0d5ff', '300': '#bda4f9',
    '400': '#b18cff', '500': '#9c76e7', '600': '#7552b6', '700': '#604396',
    '800': '#4c3577', '900': '#382759', '950': '#201635',
  };

/** Charcoal, shared by both themes. */
export const charcoal: ColorRamp = {
    '50': '#f4f4f6', '100': '#e4e4ea', '200': '#cfcfd8', '300': '#a2a2b0',
    '400': '#87878f', '500': '#55555f', '600': '#3a3a45', '700': '#2e2e37',
    '800': '#26262e', '900': '#1b1b21', '950': '#121216',
  };

/** Primary on dark: near-white actions. */
export const chalk: ColorRamp = {
    '50': '#ffffff', '100': '#fefefe', '200': '#fcfcfd', '300': '#ffffff',
    '400': '#f4f4f6', '500': '#dcdce3', '600': '#b4b4c0', '700': '#83838f',
    '800': '#55555f', '900': '#2e2e37', '950': '#121216',
  };

/** Primary on light: near-black actions. */
export const ink: ColorRamp = {
    '50': '#fafafc', '100': '#f0f0f4', '200': '#e0e0e7', '300': '#c3c3cd',
    '400': '#9494a1', '500': '#55555f', '600': '#1b1b21', '700': '#121216',
    '800': '#0e0e11', '900': '#09090b', '950': '#050506',
  };

const spectrumAt = (step: '400' | '600'): Spectrum => ({
  coral: coral[step],
  amber: amber[step],
  mint: mint[step],
  sky: sky[step],
  violet: violet[step],
});

export const spectrumDark = spectrumAt('400');
/** Spectrum colours mark categories rather than carry text, so amber can stay golden. */
export const spectrumLight: Spectrum = { ...spectrumAt('600'), amber: '#e08e00' };
