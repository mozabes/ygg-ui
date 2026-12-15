import type { ComponentTokenName, TokenName } from '../tokens';
import { componentTokenNames, tokenNames } from '../tokens';
import { warn } from '../internal/warn';
import { accentVars } from './accent';

/** Any design or component token, by name without the `--ygg-` prefix. */
export type ThemeTokens = Partial<Record<TokenName | ComponentTokenName, string>>;

export interface ThemeColors {
  /** Buttons, links, focused borders, tinted surfaces: a whole ramp from one colour, with readable labels. */
  accent?: string;
  /** The page. */
  background?: string;
  /** Cards, menus, dialogs and inputs. */
  panel?: string;
  /** Body text. Headings, muted text, hairlines and raised surfaces are mixed from it. */
  text?: string;
  /** Hairlines around panels and inputs, if not the one mixed from `text`. */
  border?: string;
  /** Anything else, by token name without `--ygg-`. Wins over all of the above. */
  tokens?: ThemeTokens;
}

export interface ThemeInput extends ThemeColors {
  /** Corner radius of buttons and inputs; cards and dialogs get larger steps of it. `'0px'` is square throughout. */
  radius?: string;
  /** Font stack for everything. Load the font yourself. */
  font?: string;
  /** Font stack for headings. */
  headingFont?: string;
  /** Scales control heights and table rows: `0.85` is compact, `1.15` roomy. */
  density?: number;
  /** Differences in light mode. */
  light?: ThemeColors;
  /** Differences in dark mode. */
  dark?: ThemeColors;
}

export interface Theme {
  /** The stylesheet. Render it with `<ThemeStyle>`, or write it to a file at build time. */
  css: string;
  /** Custom properties for light mode, for a `style` prop or `setProperty`. */
  light: Record<string, string>;
  /** Custom properties for dark mode. */
  dark: Record<string, string>;
}

const known = new Set<string>([...tokenNames, ...componentTokenNames]);

function colorVars({ accent, background, panel, text, border, tokens }: ThemeColors): Record<string, string> {
  const out: Record<string, string> = {};
  const set = (value: string, ...names: (TokenName | ComponentTokenName)[]) => {
    for (const n of names) out[`--ygg-${n}`] = value;
  };
  if (accent) Object.assign(out, accentVars(accent));
  if (background) set(background, 'body-background-color', 'surface-base-color');
  if (panel) set(panel, 'panel-background-color', 'input-background-color', 'input-background-color-hover');
  if (text) {
    const soft = (percent: number) => `color-mix(in oklch, ${text} ${percent}%, transparent)`;
    set(text, 'body-color', 'text-strong', 'input-color', 'input-label-color');
    set(soft(76), 'text-muted', 'input-help-text-color');
    set(soft(68), 'text-faint', 'input-placeholder-color');
    set(soft(22), 'panel-border-color');
    set(soft(34), 'input-border-color');
    set(soft(55), 'input-border-color-hover');
    set(soft(12), 'surface-border-soft-color');
    set(soft(7), 'surface-raised-color');
    set(soft(13), 'surface-raised-color-hover');
  }
  if (border) set(border, 'panel-border-color', 'input-border-color', 'surface-border-soft-color');
  for (const [name, value] of Object.entries(tokens ?? {})) {
    if (value === undefined) continue;
    if (!known.has(name)) warn('defineTheme', `there is no token "${name}"${name.startsWith('--') ? ' (leave off the `--ygg-` prefix)' : ''}, so it does nothing. List them with \`npx ygg-ui tokens\`.`);
    out[`--ygg-${name}`] = value;
  }
  return out;
}

/** WCAG contrast of two `#rrggbb` colours; undefined for anything else. */
function hexContrast(a = '', b = '') {
  const luminance = (hex: string) => {
    if (!/^#[0-9a-f]{6}$/i.test(hex)) return NaN;
    const [r, g, bl] = [1, 3, 5].map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [x, y] = [luminance(a), luminance(b)];
  return Number.isNaN(x + y) ? undefined : (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

/**
 * A theme from a few choices, for light and dark at once.
 *
 * ```tsx
 * export const theme = defineTheme({
 *   accent: '#e8452c',
 *   radius: '0.75rem',
 *   light: { background: '#fff9f5', panel: '#ffffff', text: '#2b1a14' },
 *   dark: { background: '#171110', panel: '#221a18', text: '#f3e9e5' },
 *   tokens: { 'card-shadow': 'none' },
 * });
 *
 * <ThemeStyle theme={theme} />   // once, at the root
 * ```
 *
 * What is set at the top goes for both modes; `light` and `dark` add to it. Modes are picked as usual:
 * `ygg-theme-light` or `ygg-theme-dark` on `<html>`, or neither to follow the system.
 */
export function defineTheme({ light = {}, dark = {}, radius, font, headingFont, density, ...both }: ThemeInput): Theme {
  const shape: Record<string, string> = {};
  if (radius !== undefined) {
    const step = (by: number) => (by === 1 ? radius : `calc(${radius} * ${by})`);
    Object.assign(shape, {
      '--ygg-border-radius-small': step(0.75),
      '--ygg-border-radius-medium': step(1),
      '--ygg-border-radius-large': step(1.5),
      '--ygg-border-radius-x-large': step(2),
    });
    if (parseFloat(radius) === 0) shape['--ygg-border-radius-pill'] = '0px';
  }
  if (font) shape['--ygg-font-sans'] = font;
  if (headingFont) shape['--ygg-font-display'] = headingFont;
  if (density !== undefined) shape['--ygg-density'] = String(density);

  // Merged choices, not merged variables: what is mixed from `text` follows the mode's own text.
  const mode = (own: ThemeColors) => ({ ...shape, ...colorVars({ ...both, ...own, tokens: { ...both.tokens, ...own.tokens } }) });
  for (const [name, own] of [['light', light], ['dark', dark]] as const) {
    const { text, background, panel } = { ...both, ...own };
    for (const [where, on] of [['background', background], ['panel', panel]] as const) {
      const ratio = hexContrast(text, on);
      if (ratio !== undefined && ratio < 4.5) warn('defineTheme', `${name} text ${text} on ${where} ${on} is ${ratio.toFixed(1)}:1. Readable text needs 4.5:1.${both.text && both.background && !own.text ? ` Give \`${name}\` its own colours.` : ''}`);
    }
  }
  const vars = { light: mode(light), dark: mode(dark) };

  const block = (selector: string, values: Record<string, string>, scheme: string) =>
    `${selector} {\n  color-scheme: ${scheme};\n${Object.entries(values).map(([k, v]) => `  ${k}: ${v};`).join('\n')}\n}`;
  const css = [
    block(':root, .ygg-theme-dark', vars.dark, 'dark'),
    block('.ygg-theme-light', vars.light, 'light'),
    `@media (prefers-color-scheme: light) {\n${block(':root:where(:not([class*="ygg-theme-"]))', vars.light, 'light')}\n}`,
  ].join('\n');
  return { css, ...vars };
}
