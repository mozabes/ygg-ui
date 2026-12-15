// The command line agents use, run as they run it. `yarn test:cli` (needs `yarn build` first).
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import test from 'node:test';

const root = resolve(import.meta.dirname, '..');
const run = (...args) => {
  const { stdout, stderr, status } = spawnSync(process.execPath, [resolve(root, 'bin/ygg-ui.mjs'), ...args], { cwd: resolve(import.meta.dirname, 'fixtures'), encoding: 'utf8' });
  return { out: stdout + stderr, status };
};

test('check finds what is hand-made', () => {
  const { out, status } = run('check', 'src/Bad.tsx', 'src/a.module.css');
  assert.equal(status, 1);
  const lines = out.split('\n');
  const has = (where, rule, text = '') => assert.ok(lines.some((l) => l.startsWith(`${where} `) && l.includes(`  ${rule}  `) && l.includes(text)), `${where} ${rule} ${text}\n${out}`);
  has('src/Bad.tsx:4', 'utility-classes');
  has('src/Bad.tsx:4', 'raw-color');
  has('src/Bad.tsx:4', 'raw-size', 'padding');
  has('src/Bad.tsx:4', 'raw-size', 'fontSize');
  has('src/Bad.tsx:5', 'hand-built', 'keyboard');
  has('src/Bad.tsx:6', 'hand-built', 'role="button"');
  has('src/Bad.tsx:7', 'unknown-token', 'Did you mean --ygg-surface-raised-color?');
  has('src/Bad.tsx:12', 'hand-built', 'Link');
  has('src/Bad.tsx:14', 'hand-built', 'Dialog');
  has('src/Bad.tsx:16', 'raw-color');
  has('src/Bad.tsx:22', 'raw-color');
  has('src/a.module.css:1', 'raw-color');
  has('src/a.module.css:2', 'ramp-step');
  has('src/a.module.css:2', 'raw-size', 'font-weight');
  has('src/a.module.css:3', 'unknown-token', 'Did you mean --ygg-text-muted?');
});

test('check leaves good code alone', () => {
  const { out, status } = run('check', 'src/Good.tsx');
  assert.match(out, /^1 files checked: 0 errors, 0 warnings\.\n$/);
  assert.equal(status, 0);
});

test('search puts the right component first', () => {
  const first = (q) => run('search', ...q.split(' ')).out.match(/^- (\w+):/m)?.[1];
  for (const [q, want] of [['time picker', 'TimePicker'], ['multi select', 'MultiSelect'], ['date range', 'DateRangePicker'], ['autocomplete', 'Combobox'], ['modal', 'Dialog'], ['DataTable', 'Table'], ['snackbar', 'ToastProvider'], ['dark mode', 'defineTheme']]) assert.equal(first(q), want, q);
});

test('search says when something is not here', () => {
  assert.match(run('search', 'rich', 'text', 'editor').out, /^No editor here/);
  assert.match(run('search', 'line', 'chart').out, /^Charts are in a sibling package/);
  assert.match(run('search', 'footer', 'zzz').out, /^Nothing here covers all of/);
});

test('docs suggests the name that was meant', () => {
  const { out, status } = run('docs', 'Buton');
  assert.match(out, /Did you mean Button\?/);
  assert.equal(status, 1);
});

test('tokens shows values, overrides and no internals', () => {
  assert.match(run('tokens', 'text-muted').out, /--ygg-text-muted +#a2a2b0 {2}\| {2}#55555f/);
  assert.match(run('tokens', 'card-shadow').out, /--ygg-card-shadow +var\(--ygg-shadow-small\)/);
  assert.doesNotMatch(run('tokens').out, /--ygg-filled-bg|--ygg-hi\b/);
});
