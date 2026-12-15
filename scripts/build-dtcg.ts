#!/usr/bin/env tsx
/**
 * Emits the token set in the W3C Design Tokens Community Group (DTCG) format.
 *
 * Why: the roadmap's biggest gap is keeping design tools in sync with code.
 * DTCG is the interchange format Figma Variables, Tokens Studio and Style
 * Dictionary all read, so publishing it removes the need for a bespoke export
 * per tool - the `gen-tailwind.ts` the roadmap proposes becomes one consumer of
 * this file rather than a parallel source of truth.
 *
 * The TS token modules stay authoritative. This is a projection of them, never
 * an input, so there is exactly one place a value can be changed.
 *
 * Spec: https://tr.designtokens.org/format/
 *   - `color` values must be hex; `hsl(...)` and other CSS notations are not
 *     valid DTCG, so the primitive palette is converted on the way out
 *   - `dimension` and `duration` take { value: number, unit: string }, not strings
 *   - `fontFamily` takes a string or an array of strings
 *   - `$type` is inherited by nested tokens from the nearest ancestor group
 *   - aliases are `{group.token}` references
 *
 * Run: yarn tokens:dtcg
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
import { formatHex, formatHex8, interpolate, parse } from 'culori';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = resolve(ROOT, 'tokens/dtcg');

type Json = Record<string, unknown>;

/**
 * DTCG colors are hex. The palette is authored in `hsl()` because that is what
 * reads well in source and what the ramp generator produces, so convert here
 * rather than changing the authoring format.
 */
const unresolvedColors: string[] = [];

/**
 * Resolve `color-mix(in <space>, <a> <p>%, <b>)` ourselves. The Omarchy themes
 * use it for hover surfaces so the CSS stays legible, but culori does not
 * evaluate CSS functions and a DTCG colour must be a literal hex.
 */
function resolveColorMix(raw: string) {
  const m = /^color-mix\(\s*in\s+([\w-]+)\s*,\s*(.+?)\s+([\d.]+)%\s*,\s*(.+?)\s*\)$/i.exec(raw.trim());
  if (!m) return null;
  const [, space, aRaw, pct, bRaw] = m;
  const a = parse(aRaw), b = parse(bRaw);
  if (!a || !b) return null;
  // "A 82%" weights A at 82%, so the interpolation sits 18% of the way to B.
  const t = 1 - Number(pct) / 100;
  try { return interpolate([a, b], space as never)(t); } catch { return null; }
}

function hex(raw: string, path: string): string {
  const c = resolveColorMix(raw) ?? parse(raw.trim());
  if (!c) { unresolvedColors.push(`${path} = ${raw}`); return raw; }
  return (c.alpha !== undefined && c.alpha < 1 ? formatHex8(c) : formatHex(c)) ?? raw;
}

/** "0.75rem" -> { value: 0.75, unit: "rem" }. Unitless zero still needs a unit. */
function dimension(raw: string): Json | null {
  const m = /^(-?[\d.]+)(px|rem|em|%)?$/.exec(raw.trim());
  if (!m) return null;
  const value = Number(m[1]);
  if (!Number.isFinite(value)) return null;
  return { $value: { value, unit: m[2] ?? 'rem' } };
}

/** "150ms" / "0.15s" -> { value, unit }. */
function duration(raw: string): Json | null {
  const m = /^([\d.]+)(ms|s)$/.exec(raw.trim());
  if (!m) return null;
  return { $value: { value: Number(m[1]), unit: m[2] } };
}

/** CSS `box-shadow` layers -> DTCG shadow objects. Lengths are always written x, y, blur, spread. */
function shadow(raw: string, path: string): Json {
  // Split on the commas between layers, not the ones inside a colour.
  const layers = raw.split(/,(?![^(]*\))/).map((layer) => {
    const color = /(?:hsl|rgb|oklch)a?\([^)]*\)|#[0-9a-f]+/i.exec(layer)![0];
    const px = layer.replace(color, '').trim().split(/\s+/).map((v) => ({ value: parseFloat(v), unit: 'px' }));
    const zero = { value: 0, unit: 'px' };
    return { color: hex(color, path), offsetX: px[0], offsetY: px[1], blur: px[2] ?? zero, spread: px[3] ?? zero };
  });
  return { $value: layers.length === 1 ? layers[0] : layers };
}

const group = ($type: string, tokens: Json): Json => ({ $type, ...tokens });

function ramp(r: Record<string, string>, path: string): Json {
  return Object.fromEntries(Object.entries(r).map(([step, v]) => [step, { $value: hex(v, `${path}.${step}`) }]));
}

/** Only emit what the spec can express; anything skipped is reported, never silently dropped. */
const skipped: string[] = [];

function dimensionGroup(name: string, src: Record<string, string>): Json {
  const out: Json = {};
  for (const [k, v] of Object.entries(src)) {
    const d = dimension(v);
    if (d) out[k] = d;
    else skipped.push(`${name}.${k} = ${JSON.stringify(v)}`);
  }
  return group('dimension', out);
}

// --- base: everything that does not change between themes ---------------------
const base: Json = {
  color: group('color', Object.fromEntries(
    Object.entries(primitiveColors).map(([hue, r]) => [hue, ramp(r, `color.${hue}`)]),
  )),
  spacing: dimensionGroup('spacing', scales.spacing),
  fontSize: dimensionGroup('fontSize', scales.fontSize),
  borderRadius: dimensionGroup('borderRadius', scales.borderRadius),
  letterSpacing: dimensionGroup('letterSpacing', scales.letterSpacing),
  fontFamily: group('fontFamily', Object.fromEntries(
    // The spec takes an array of family names; splitting keeps the fallback
    // chain machine-readable instead of one opaque string.
    Object.entries(scales.fontFamily).map(([k, v]) => [
      k, { $value: v.split(',').map((s) => s.trim().replace(/^['"]|['"]$/g, '')) },
    ]),
  )),
  fontWeight: group('fontWeight', Object.fromEntries(
    Object.entries(scales.fontWeight).map(([k, v]) => [k, { $value: Number(v) }]),
  )),
  lineHeight: group('number', Object.fromEntries(
    Object.entries(scales.lineHeight).map(([k, v]) => [k, { $value: Number(v) }]),
  )),
  duration: group('duration', Object.fromEntries(
    Object.entries(scales.transition)
      .map(([k, v]) => [k, duration(v)])
      .filter(([, v]) => v !== null) as [string, Json][],
  )),
  easing: group('cubicBezier', Object.fromEntries(
    Object.entries(scales.easing).map(([k, v]) => [k, { $value: v.match(/-?[\d.]+/g)!.map(Number) }]),
  )),
  zIndex: group('number', Object.fromEntries(
    Object.entries(scales.zIndex).map(([k, v]) => [k, { $value: Number(v) }]),
  )),
};

// --- per theme: semantic roles and chrome --------------------------------------
function themeFile(t: ThemeSource): Json {
  return {
    color: group('color', {
      ...Object.fromEntries(Object.entries(t.semanticColors).map(([role, r]) => [role, ramp(r, `${t.name}.${role}`)])),
      surface: {
        base: { $value: hex(t.surface.baseColor, 'surface.base') },
        raised: { $value: hex(t.surface.raisedColor, 'surface.raised') },
        raisedHover: { $value: hex(t.surface.raisedColorHover, 'surface.raisedHover') },
        overlay: { $value: hex(t.surface.overlayColor, 'surface.overlay') },
        borderSoft: { $value: hex(t.surface.borderSoftColor, 'surface.borderSoft') },
      },
      body: {
        // colorScheme rides the token it describes rather than the file root:
        // Style Dictionary walks any root-level $ key as a token and reports a
        // collision when base and a theme are loaded together.
        $extensions: { 'io.ygg.colorScheme': t.colorScheme },
        background: { $value: hex(t.body.backgroundColor, 'body.background') },
        text: { $value: hex(t.body.color, 'body.text') },
      },
      text: {
        strong: { $value: hex(t.text.strong, 'text.strong') },
        muted: { $value: hex(t.text.muted, 'text.muted') },
        faint: { $value: hex(t.text.faint, 'text.faint') },
        accent: { $value: hex(t.text.accent, 'text.accent') },
      },
      tint: Object.fromEntries(
        Object.entries(t.tints).map(([role, tint]) => [role, {
          background: { $value: hex(tint.background, `tint.${role}.background`) },
          foreground: { $value: hex(tint.foreground, `tint.${role}.foreground`) },
          border: { $value: hex(tint.border, `tint.${role}.border`) },
        }]),
      ),
      panel: {
        background: { $value: hex(t.panel.backgroundColor, 'panel.background') },
        border: { $value: hex(t.panel.borderColor, 'panel.border') },
      },
      input: Object.fromEntries(Object.entries(t.inputColor).map(([k, v]) => [k, { $value: hex(v, `input.${k}`) }])),
      // Aliases, as in the CSS: a ramp edit reaches the filled controls.
      fill: Object.fromEntries(
        (['primary', 'success', 'warning', 'danger'] as const).map((role) => [
          role,
          Object.fromEntries(Object.entries(t.fillByRole?.[role] ?? t.fill).map(([state, step]) => [state, { $value: `{color.${role}.${step}}` }])),
        ]),
      ),
      spectrum: Object.fromEntries(Object.entries(t.spectrum).map(([k, v]) => [k, { $value: hex(v, `spectrum.${k}`) }])),
      solid: Object.fromEntries(Object.entries(t.solid).map(([k, v]) => [k, { $value: hex(v, `solid.${k}`) }])),
    }),
    shadow: group('shadow', Object.fromEntries(Object.entries(t.shadow).map(([k, v]) => [k, shadow(v, `shadow.${k}`)]))),
    panelBorderWidth: group('dimension', { default: dimension(t.panel.borderWidth) }),
  };
}

mkdirSync(OUT, { recursive: true });
const write = (name: string, data: Json) => {
  writeFileSync(resolve(OUT, name), JSON.stringify(data, null, 2) + '\n');
  console.log(`  wrote tokens/dtcg/${name}`);
};

write('base.tokens.json', base);
// The Omarchy entries are raw desktop themes, not resolved ThemeSources; the
// desktop is the source of truth, so they go through the same resolver the CSS
// build uses rather than being duplicated here.
const themes: ThemeSource[] = [dark, light, ...[tokyoNight, omarchyCurrent].map(fromOmarchy)];
for (const t of themes) {
  write(`theme-${t.name}.tokens.json`, themeFile(t));
}

if (skipped.length) {
  console.log(`\n  ${skipped.length} value(s) not expressible as DTCG dimensions, left out:`);
  for (const s of skipped) console.log(`    ${s}`);
}
if (unresolvedColors.length) {
  console.log(`\n  ${unresolvedColors.length} colour(s) could not be parsed to hex, emitted as-is:`);
  for (const c of unresolvedColors) console.log(`    ${c}`);
}
console.log('\nDTCG export complete.');
