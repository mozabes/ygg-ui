// The command line agents use, run as they run it. `yarn test:cli` (needs `yarn build` first).
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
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
  // Its plain external <a> is fine, and could be a Link: that is for `adopt` to say.
  assert.match(out, /^1 files checked: 0 errors, 0 warnings\.\nCould also be ygg-ui: 1 element\./);
  assert.equal(status, 0);
});

test('check knows each component’s props', () => {
  const { out, status } = run('check', 'src/Props.tsx');
  assert.equal(status, 1);
  assert.match(out, /Props\.tsx:6 .*unknown-prop.*<Row> has no `actions` prop\. It takes start, end/);
  assert.match(out, /Props\.tsx:7 .*Did you mean variant\?/);
  assert.match(out, /Props\.tsx:8 .*only a hover tooltip/);
  // DOM props, data- and aria-, spreads, generics in types and code shown as text are all fine.
  assert.equal(out.match(/unknown-prop/g).length, 3, out);
});

test('adopt names the component a class is standing in for', () => {
  const { out, status } = run('adopt', 'src/Adopt.tsx');
  assert.equal(status, 0);
  const says = (use, line) => assert.match(out, new RegExp(`^  ${use}: .*\\(lines? [\\d, ]*\\b${line}\\b`, 'm'), `${use} ${line}\n${out}`);
  says('Card', 7);
  says('Text lines', 8);
  says('Text numeric', 9);
  says('Badge or Tag', 10);
  says('Stack', 11);
  says('Row href, or Card href', 12);
  says('Row', 13);
  says('Text', 14);
  // The gradient, the one marked ygg-allow and the overlay stay the app's own; a bare div is only structure.
  assert.match(out, /On ygg-ui: 2 elements\. Could be: 8\. The app's own styling: 3 /);
  assert.match(out, /^20% of what could be ygg-ui is\.$/m);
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

test('layout prints the guide, and its shapes', () => {
  const { out, status } = run('layout');
  assert.equal(status, 0);
  assert.match(out, /What happens when it gets narrow/);
  assert.match(out, /^bento +Cards of different sizes/m);
  assert.match(run('layout', 'bento').out, /<GridItem span=\{2\} rowSpan=\{2\}>/);
  assert.equal(run('layout', 'nope').status, 1);
});

test('the layout guide gives the widths the stylesheets use', () => {
  const guide = readFileSync(resolve(root, 'LAYOUT.md'), 'utf8');
  const says = (piece, width) => assert.match(guide, new RegExp(`^\\| \`${piece}\` \\|[^|]*\\| [^|]*\\b${width} `, 'm'), `${piece} ${width}`);
  const css = (path) => readFileSync(resolve(root, 'src/components', path), 'utf8');
  const uses = (path, text) => assert.ok(css(path).includes(text), `${path} no longer has "${text}": update LAYOUT.md`);
  for (const [piece, width, path, text] of [
    ['Row detail', '40rem', 'row/Row.module.css', '@media (width < 40rem)'],
    ['Grid columns collapse', '40rem', 'grid/Grid.module.css', '@media (width < 40rem)'],
    ['Grid aside', '60rem', 'grid/Grid.module.css', '@media (min-width: 60.01rem)'],
    ['Stepper', '40rem', 'stepper/Stepper.module.css', '@media (max-width: 40rem)'],
    ['Navbar collapseLinks', '40rem', 'navbar/Navbar.module.css', '@media (max-width: 40rem)'],
    ['Hero art', '60rem', 'hero/Hero.module.css', '@media (max-width: 60rem)'],
    ['AppShell', '48rem', 'app-shell/AppShell.tsx', "breakpoint = '48rem'"],
    ['Switcher', '30rem', 'switcher/Switcher.tsx', "threshold = '30rem'"],
    ['FormRow', '8rem', 'form-row/FormRow.tsx', "minFieldWidth = '8rem'"],
    ['StatGroup', '5rem', 'stat-group/StatGroup.tsx', "minCellWidth = '5rem'"],
    ['MediaHeader', '14rem', 'media-header/MediaHeader.module.css', 'flex: 1 1 14rem'],
    ['TransferList', '36rem', 'transfer-list/TransferList.module.css', '@container (width < 36rem)'],
  ]) {
    says(piece, width);
    uses(path, text);
  }
});
