#!/usr/bin/env tsx
/**
 * Token/theme codegen. Replaces the old StyleX babel-plugin compile step.
 *
 * Emits:
 *   src/styles/tokens.css              — theme-independent vars (scales + primitive palette)
 *   src/styles/themes/<name>.css       — per-theme vars (semantic colors + chrome tokens)
 *   tokens/generated/<slug>.ts         — resolved ThemeSource for Omarchy-derived themes, so
 *                                         JS consumers get typed values without needing culori
 *                                         (a devDependency here, never shipped to consumers)
 *
 * Run: yarn tokens:build
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { primitiveColors } from '../tokens/source/primitives';
import * as scales from '../tokens/source/scales';
import { dark } from '../tokens/source/themes/dark';
import { light } from '../tokens/source/themes/light';
import { tokyoNight } from '../tokens/source/themes/omarchy/tokyo-night';
import { omarchyCurrent } from '../tokens/source/themes/omarchy/current';
import type { ThemeSource } from '../tokens/source/theme-types';
import { fromOmarchy } from './from-omarchy';
import { tintVars } from '../tokens/source/tints';

const ROOT = dirname(fileURLToPath(import.meta.url)) + '/..';

const kebab = (s: string) => s.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

function cssBlock(selector: string, vars: Record<string, string>, raw: Record<string, string> = {}): string {
  const lines = [
    ...Object.entries(raw).map(([k, v]) => `  ${k}: ${v};`),
    ...Object.entries(vars).map(([k, v]) => `  --ygg-${k}: ${v};`),
  ];
  return `${selector} {\n${lines.join('\n')}\n}\n`;
}

function flatten(prefix: string, group: Record<string, string>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(group)) {
    out[`${kebab(prefix)}-${kebab(key)}`] = value;
  }
  return out;
}

function flattenRamps(prefix: string, ramps: Record<string, Record<string, string>>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [name, ramp] of Object.entries(ramps)) {
    for (const [step, value] of Object.entries(ramp)) {
      out[`${kebab(prefix)}-${kebab(name)}-${step}`] = value;
    }
  }
  return out;
}

function write(path: string, contents: string) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, contents);
  console.log(`  wrote ${path.replace(ROOT + '/', '')}`);
}

// ---- tokens.css: theme-independent -----------------------------------------------------

const tokenVars: Record<string, string> = {
  ...flattenRamps('color', primitiveColors),
  ...flatten('spacing', scales.spacing),
  ...flatten('font', scales.fontFamily),
  ...flatten('font-size', scales.fontSize),
  ...flatten('font-weight', scales.fontWeight),
  ...flatten('letter-spacing', scales.letterSpacing),
  ...flatten('line-height', scales.lineHeight),
  ...flatten('border-radius', scales.borderRadius),
  ...flatten('transition', scales.transition),
  ...flatten('z-index', scales.zIndex),
  ...flatten('input', scales.inputSizing),
};

write(resolve(ROOT, 'src/styles/tokens.css'), cssBlock(':root', tokenVars));

// ---- per-theme CSS -----------------------------------------------------------------------

// Var names the components still reference from the StyleX era. They are emitted as
// theme-derived aliases rather than left undefined: every call site spells them
// `var(--ygg-legacy-name, <hardcoded hsl>)`, so an unemitted alias silently pins 33
// components to a fixed grey that ignores the active theme. Aliasing them here is what
// makes an Omarchy-derived theme actually reach that text.
function compatAliases(theme: ThemeSource): Record<string, string> {
  return {
    'secondary-text-color': theme.text.muted,
    'card-border-color': theme.panel.borderColor,
    'card-border-width': theme.panel.borderWidth,
    'card-border-radius': scales.borderRadius.large,
    'card-padding': scales.spacing.medium,
    'spinner-track-color': theme.surface.raisedColor,
    'spinner-indicator-color': 'var(--ygg-color-primary-500)',
  };
}

const FILLED_ROLES = ['primary', 'success', 'warning', 'danger'] as const;

// `--ygg-fill-<role>{,-hover,-active,-label}`: what filled controls paint with, as references into
// the ramp so a ramp override reaches them.
function fillVars({ fill, fillByRole }: ThemeSource): Record<string, string> {
  return Object.fromEntries(
    FILLED_ROLES.flatMap((role) => {
      const ref = (step: string) => `var(--ygg-color-${role}-${step})`;
      const steps = fillByRole?.[role] ?? fill;
      return [
        [`fill-${role}`, ref(steps.rest)],
        [`fill-${role}-hover`, ref(steps.hover)],
        [`fill-${role}-active`, ref(steps.active)],
        [`fill-${role}-label`, ref(steps.label)],
      ];
    }),
  );
}

function themeVars(theme: ThemeSource): Record<string, string> {
  return {
    ...flattenRamps('color', theme.semanticColors),
    ...fillVars(theme),
    ...flatten('spectrum', { ...theme.spectrum }),
    ...flatten('solid', { ...theme.solid }),
    ...flatten('shadow', theme.shadow),
    ...flatten('panel', theme.panel),
    ...flatten('surface', theme.surface),
    ...flatten('input', theme.inputColor),
    ...flatten('body', theme.body),
    ...flatten('text', theme.text),
    ...tintVars(theme.tints, theme.semanticColors, theme),
    ...compatAliases(theme),
  };
}

// Tokens that are *computed from* a colour ramp (tints, spinner). A custom property resolves its
// var() where it is declared, so overriding a ramp on a subtree leaves these at the page's values.
// `.ygg-accent` re-declares them in that subtree, per theme, so `accentVars()` re-colours everything.
function accentScope(theme: ThemeSource, selectors: string[]): string {
  const derived = Object.fromEntries(Object.entries(themeVars(theme)).filter(([k, v]) => /var\(--ygg-color-/.test(v) && !k.startsWith('color-')));
  return `\n/* subtree accent: ramp-derived tokens re-declared where \`accentVars()\` overrides the ramp */\n${cssBlock(selectors.join(',\n'), derived)}`;
}

// `@scope` makes the *nearest* theme class win when themed sections are nested (a dark panel inside
// a light page); plain descendant selectors would let whichever theme file comes last win.
function scopedAccent(theme: ThemeSource): string {
  return `\n@scope (.ygg-theme-${theme.name}) {${accentScope(theme, [':scope.ygg-accent', ':scope .ygg-accent'])}}\n`;
}

function writeTheme(theme: ThemeSource, selector: string, suffix = '', accentSelectors: string[] = []) {
  write(
    resolve(ROOT, `src/styles/themes/${theme.name}.css`),
    cssBlock(selector, themeVars(theme), { 'color-scheme': theme.colorScheme }) +
      suffix +
      (accentSelectors.length ? accentScope(theme, accentSelectors) : '') +
      scopedAccent(theme),
  );
}

// Dark is the default theme — its vars also apply at :root, matching the original library
// (where dark values were the `defineVars` defaults, applied with no theme class needed).
writeTheme(dark, `:root, .ygg-theme-${dark.name}`, '', [':where(.ygg-accent)']);
// "Auto": with no `ygg-theme-*` class on <html>, a light system preference gets the light theme.
// Any explicit class (on <html>, or on <body> for its own subtree) still wins.
const autoLight = `\n/* theme "auto": follow prefers-color-scheme while <html> has no ygg-theme-* class */\n@media (prefers-color-scheme: light) {\n${cssBlock(':root:where(:not([class*="ygg-theme-"]))', themeVars(light), { 'color-scheme': light.colorScheme })
  .split('\n')
  .map((l) => (l ? `  ${l}` : l))
  .join('\n')}}\n@media (prefers-color-scheme: light) {\n${accentScope(light, [':root:where(:not([class*="ygg-theme-"])) :where(.ygg-accent)'])
  .split('\n')
  .map((l) => (l ? `  ${l}` : l))
  .join('\n')}}\n`;
writeTheme(light, `.ygg-theme-${light.name}`, autoLight);

// `current` starts out identical to tokyo-night (see themes/omarchy/current.ts) and gets
// overwritten by `yarn theme:sync-omarchy` to mirror whatever Omarchy theme is active.
const omarchyThemes = [tokyoNight, omarchyCurrent].map(fromOmarchy);
for (const theme of omarchyThemes) {
  writeTheme(theme, `.ygg-theme-${theme.name}`);
}

// ---- resolved Omarchy themes as typed TS (no culori needed by consumers) -----------------

function serialize(value: unknown, indent = 0): string {
  const pad = '  '.repeat(indent);
  if (Array.isArray(value)) {
    return `[${value.map((v) => serialize(v, indent + 1)).join(', ')}]`;
  }
  if (value && typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>)
      .map(([k, v]) => `${pad}  ${JSON.stringify(k)}: ${serialize(v, indent + 1)},`)
      .join('\n');
    return `{\n${entries}\n${pad}}`;
  }
  return JSON.stringify(value);
}

for (const theme of omarchyThemes) {
  const varName = theme.name.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());
  const contents = `// Generated by scripts/build-theme.ts — do not edit by hand.
import type { ThemeSource } from '../source/theme-types';

export const ${varName}: ThemeSource = ${serialize(theme)};
`;
  write(resolve(ROOT, `tokens/generated/${theme.name.replace(/^omarchy-/, '')}.ts`), contents);
}

console.log('Theme codegen complete.');
