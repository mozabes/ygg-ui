#!/usr/bin/env tsx
/**
 * Checks tokens/dtcg/*.tokens.json against the DTCG format rules.
 *
 * A generator that emits plausible-looking JSON is easy; one that emits JSON a
 * third-party tool will actually accept is the point. This encodes the rules
 * that bite in practice - colours must be hex (not `hsl()` or `color-mix()`),
 * dimensions and durations are {value, unit} objects rather than CSS strings,
 * and every leaf needs a $type in scope through group inheritance.
 *
 * Run: yarn tokens:validate
 */
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = resolve(dirname(fileURLToPath(import.meta.url)), '../tokens/dtcg');

const HEX = /^#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;
const RESERVED_IN_NAME = /[.{}]/;
const TYPES = new Set([
  'color', 'dimension', 'fontFamily', 'fontWeight', 'duration', 'number',
  'cubicBezier', 'strokeStyle', 'border', 'transition', 'shadow', 'gradient', 'typography',
]);

const errors: string[] = [];
let leaves = 0;

function isDimensionValue(v: unknown): boolean {
  return !!v && typeof v === 'object'
    && typeof (v as { value?: unknown }).value === 'number'
    && typeof (v as { unit?: unknown }).unit === 'string';
}

function walk(node: unknown, path: string, inherited: string | undefined): void {
  if (!node || typeof node !== 'object') return;
  const n = node as Record<string, unknown>;
  const type = (n.$type as string | undefined) ?? inherited;

  if ('$value' in n) {
    leaves++;
    const v = n.$value;
    // An alias defers validation to whatever it points at.
    if (typeof v === 'string' && /^\{[^}]+\}$/.test(v)) return;
    if (!type) { errors.push(`${path}: no $type in scope`); return; }
    if (!TYPES.has(type)) { errors.push(`${path}: unknown $type "${type}"`); return; }

    if (type === 'color' && !(typeof v === 'string' && HEX.test(v))) {
      errors.push(`${path}: color must be hex, got ${JSON.stringify(v)}`);
    } else if ((type === 'dimension' || type === 'duration') && !isDimensionValue(v)) {
      errors.push(`${path}: ${type} must be {value,unit}, got ${JSON.stringify(v)}`);
    } else if (type === 'cubicBezier' && !(Array.isArray(v) && v.length === 4 && v.every((x) => typeof x === 'number'))) {
      errors.push(`${path}: cubicBezier must be four numbers, got ${JSON.stringify(v)}`);
    } else if (type === 'shadow') {
      for (const layer of (Array.isArray(v) ? v : [v]) as Record<string, unknown>[]) {
        if (!HEX.test(String(layer.color))) errors.push(`${path}: shadow color must be hex, got ${JSON.stringify(layer.color)}`);
        for (const k of ['offsetX', 'offsetY', 'blur', 'spread']) if (!isDimensionValue(layer[k])) errors.push(`${path}: shadow ${k} must be {value,unit}`);
      }
    } else if (type === 'number' && typeof v !== 'number') {
      errors.push(`${path}: number must be numeric, got ${JSON.stringify(v)}`);
    } else if (type === 'fontFamily' && !(typeof v === 'string' || Array.isArray(v))) {
      errors.push(`${path}: fontFamily must be a string or array`);
    } else if (type === 'fontWeight' && !(typeof v === 'number' || typeof v === 'string')) {
      errors.push(`${path}: fontWeight must be a number or keyword`);
    }
    return;
  }

  for (const [key, value] of Object.entries(n)) {
    if (key.startsWith('$')) continue;
    if (RESERVED_IN_NAME.test(key)) errors.push(`${path}.${key}: name contains "." "{" or "}"`);
    walk(value, path ? `${path}.${key}` : key, type);
  }
}

const files = readdirSync(DIR).filter((f) => f.endsWith('.tokens.json'));
if (!files.length) {
  console.error(`no token files in ${DIR} - run yarn tokens:dtcg first`);
  process.exit(1);
}
for (const f of files) walk(JSON.parse(readFileSync(join(DIR, f), 'utf8')), '', undefined);

console.log(`${leaves} tokens across ${files.length} files`);
if (errors.length) {
  console.error(`\n${errors.length} violation(s):`);
  for (const e of errors) console.error(`  ${e}`);
  process.exit(1);
}
console.log('DTCG validation passed.');
