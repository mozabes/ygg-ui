// What the studio can change, and the tokens each choice sets. The same map drives the preview and
// the CSS shown for copying, so what you copy is what you saw.
import { accentVars } from '@mozabes/ygg-ui';
import { borderRadius, fontFamily, fontSize, fontWeight, inputSizing, spacing } from '../../../tokens/source/scales';

export const FONTS = {
  Geist: "'Geist', system-ui, sans-serif",
  System: fontFamily.sans,
  Nunito: "'Nunito', system-ui, sans-serif",
  Outfit: "'Outfit', system-ui, sans-serif",
  Fraunces: "'Fraunces', Georgia, serif",
  'Space Mono': "'Space Mono', ui-monospace, monospace",
} as const;
export type FontName = keyof typeof FONTS;

export interface Settings {
  mode: 'dark' | 'light';
  primary?: string;
  background?: string;
  panel?: string;
  text?: string;
  link?: string;
  body: FontName;
  heading: FontName;
  /** Multipliers on the library's scales. */
  type: number;
  space: number;
  height: number;
  /** Corner radius in px. */
  radius: number;
  border: number;
  shadow: 'none' | 'soft' | 'hard';
  weight: '400' | '500' | '700' | '800';
}

export const DEFAULTS: Settings = { mode: 'dark', body: 'System', heading: 'System', type: 1, space: 1, height: 1, radius: 4, border: 1, shadow: 'soft', weight: '500' };

export const PRESETS: Record<string, Settings> = {
  Default: DEFAULTS,
  Candy: { mode: 'light', primary: '#e0218a', background: '#fff0f7', panel: '#ffffff', text: '#3a0b25', link: '#7a1fd0', body: 'Nunito', heading: 'Nunito', type: 1.05, space: 1.15, height: 1.15, radius: 22, border: 2, shadow: 'soft', weight: '800' },
  Terminal: { mode: 'dark', primary: '#7be0a0', background: '#050a07', panel: '#0a140e', text: '#c8f5d6', link: '#7be0a0', body: 'Space Mono', heading: 'Space Mono', type: 0.9, space: 0.8, height: 0.9, radius: 0, border: 1, shadow: 'none', weight: '400' },
  Editorial: { mode: 'light', primary: '#8c2f1b', background: '#faf6ee', panel: '#fffdf8', text: '#221a14', link: '#8c2f1b', body: 'System', heading: 'Fraunces', type: 1.05, space: 1.1, height: 1, radius: 2, border: 1, shadow: 'none', weight: '500' },
  Poster: { mode: 'light', primary: '#ffc53d', background: '#d6f2fc', panel: '#ffffff', text: '#121216', link: '#121216', body: 'Outfit', heading: 'Outfit', type: 1.1, space: 1, height: 1.1, radius: 10, border: 3, shadow: 'hard', weight: '800' },
};

/** Black or white, whichever reads better on `hex`. */
function labelOn(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.18 ? '#121216' : '#ffffff';
}

const camelToKebab = (s: string) => s.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
const scaled = (prefix: string, scale: Record<string, string>, by: number) =>
  Object.fromEntries(Object.entries(scale).map(([k, v]) => [`--ygg-${prefix}-${camelToKebab(k)}`, `${+(parseFloat(v) * by).toFixed(3)}rem`]));
const pick = (source: Record<string, string>, test: RegExp) => Object.fromEntries(Object.entries(source).filter(([k]) => test.test(k)));

const borderWidthDefault = parseFloat(inputSizing.borderWidth);

/** The library's own values, for undoing this site's font and corner choices inside the sample. */
export const LIBRARY_BASE: Record<string, string> = {
  '--ygg-font-sans': fontFamily.sans,
  '--ygg-font-mono': fontFamily.mono,
  '--ygg-font-display': fontFamily.sans,
  '--ygg-font-weight-bold': fontWeight.bold,
  '--ygg-border-radius-medium': borderRadius.medium,
  '--ygg-border-radius-large': borderRadius.large,
  '--ygg-input-border-radius-small': inputSizing.borderRadiusSmall,
  '--ygg-input-border-radius-medium': inputSizing.borderRadiusMedium,
  '--ygg-input-border-radius-large': inputSizing.borderRadiusLarge,
};

/** Only what differs from the library's defaults. */
export function tokensFor(s: Settings): Record<string, string> {
  const out: Record<string, string> = {};
  if (s.primary) {
    Object.assign(out, accentVars(s.primary), {
      '--ygg-fill-primary': s.primary,
      '--ygg-fill-primary-hover': `color-mix(in oklch, ${s.primary} 85%, white)`,
      '--ygg-fill-primary-active': `color-mix(in oklch, ${s.primary} 85%, black)`,
      '--ygg-fill-primary-label': labelOn(s.primary),
    });
  }
  if (s.background) {
    out['--ygg-body-background-color'] = s.background;
    out['--ygg-surface-base-color'] = s.background;
  }
  if (s.panel) {
    out['--ygg-panel-background-color'] = s.panel;
    out['--ygg-input-background-color'] = s.panel;
  }
  if (s.text) {
    const soft = (n: number) => `color-mix(in oklch, ${s.text} ${n}%, transparent)`;
    for (const t of ['body-color', 'text-strong', 'input-color', 'input-label-color']) out[`--ygg-${t}`] = s.text;
    out['--ygg-text-muted'] = soft(72);
    out['--ygg-text-faint'] = soft(60);
    out['--ygg-panel-border-color'] = soft(22);
    out['--ygg-input-border-color'] = soft(30);
    out['--ygg-surface-raised-color'] = soft(8);
    out['--ygg-surface-raised-color-hover'] = soft(14);
  }
  if (s.link) {
    out['--ygg-text-accent'] = s.link;
    out['--ygg-input-focus-ring-color'] = `color-mix(in oklch, ${s.link} 45%, transparent)`;
  }
  if (s.body !== DEFAULTS.body) out['--ygg-font-sans'] = FONTS[s.body];
  if (s.heading !== s.body) out['--ygg-font-display'] = FONTS[s.heading];
  if (s.type !== 1) {
    Object.assign(out, scaled('font-size', fontSize, s.type), scaled('input', pick(inputSizing, /^fontSize/), s.type));
  }
  if (s.space !== 1) Object.assign(out, scaled('spacing', spacing, s.space), scaled('input', pick(inputSizing, /^spacing/), s.space));
  if (s.height !== 1) Object.assign(out, scaled('input', pick(inputSizing, /^height/), s.height));
  if (s.radius !== DEFAULTS.radius) {
    const px = (n: number) => `${Math.round(n)}px`;
    out['--ygg-border-radius-small'] = px(Math.min(s.radius * 0.75, 8));
    out['--ygg-border-radius-medium'] = px(s.radius);
    out['--ygg-border-radius-large'] = px(s.radius * 1.5);
    out['--ygg-border-radius-x-large'] = px(s.radius * 2);
    out['--ygg-card-border-radius'] = px(s.radius * 1.5);
    for (const size of ['small', 'medium', 'large']) out[`--ygg-input-border-radius-${size}`] = px(s.radius);
    if (s.radius === 0) out['--ygg-border-radius-pill'] = '0px';
  }
  if (s.border !== borderWidthDefault) {
    out['--ygg-input-border-width'] = `${s.border}px`;
    out['--ygg-panel-border-width'] = `${s.border}px`;
    out['--ygg-card-border-width'] = `${s.border}px`;
  }
  if (s.shadow === 'none') out['--ygg-card-shadow'] = 'none';
  if (s.shadow === 'hard') {
    const ink = s.text ?? '#000000';
    out['--ygg-card-shadow'] = `6px 6px 0 ${ink}`;
    out['--ygg-button-primary-shadow'] = `3px 3px 0 ${ink}`;
  }
  if (s.weight !== DEFAULTS.weight) out['--ygg-button-font-weight'] = s.weight;
  return out;
}


export function cssFor(s: Settings) {
  const lines = Object.entries(tokensFor(s)).map(([k, v]) => `  ${k}: ${v};`);
  const selector = s.mode === 'light' ? ':root.ygg-theme-light' : ':root';
  return lines.length ? `${selector} {\n${lines.join('\n')}\n}` : `/* The defaults. Change something above and it appears here. */`;
}
