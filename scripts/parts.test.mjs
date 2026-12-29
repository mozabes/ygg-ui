// Every component names its outer element with `data-slot`, so an app always has a stable way to find and
// style it. This reads the source: each exported component that takes a `className` must set a name.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const root = join(import.meta.dirname, '../src/components');

/** Components without a name of their own, and why. */
const EXCEPTIONS = {
  Icon: 'a glyph inside something else, which has the name',
  SearchInput: 'an Input, with the Input names',
};

/** Exported components in a file, each with its source up to the next top-level export. */
function componentsIn(source) {
  const starts = [...source.matchAll(/^export function ([A-Z]\w*)/gm)];
  return starts.map((m) => {
    const next = source.slice(m.index + 1).search(/^(export |\/\*\*)/m);
    return { name: m[1], body: next < 0 ? source.slice(m.index) : source.slice(m.index, m.index + 1 + next) };
  });
}

const components = readdirSync(root, { recursive: true })
  .filter((f) => f.endsWith('.tsx') && !f.endsWith('.stories.tsx'))
  .flatMap((f) => componentsIn(readFileSync(join(root, f), 'utf8')).map((c) => ({ ...c, file: f })));

const named = ({ body }) => /data-slot|slotName|\bslot\(/.test(body);
/** `className` as a prop, not `className=` on an element inside. */
const takesClassName = ({ body }) => /\{\.\.\.rest\}|\bclassName[,)} ]/.test(body);

test('every component that takes a className has a data-slot', () => {
  assert.ok(components.length > 150, 'found too few components: has the source moved?');
  const missing = components.filter((c) => takesClassName(c) && !named(c) && !EXCEPTIONS[c.name]);
  assert.deepEqual(missing.map((c) => `${c.name} (${c.file})`), []);
});

test('the exceptions are still needed', () => {
  const stale = Object.keys(EXCEPTIONS).filter((name) => {
    const found = components.find((c) => c.name === name);
    return !found || named(found);
  });
  assert.deepEqual(stale, []);
});
