#!/usr/bin/env node
// The command line agents (and people) use against the installed package. Node built-ins only.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { adopt } from './adopt.mjs';
import { check, distance } from './check.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DOCS = join(ROOT, 'dist/docs');
const read = (path) => readFileSync(path, 'utf8');

const HELP = `ygg-ui <command>

  docs                 every component, one line each
  docs <Name...>       props, types and an example for each name
  search <words...>    find a component by what you are building
  recipe [name]        whole screens to start from
  layout [name]        which layout piece to use, what each does when narrow, and page shapes to copy
  tokens [filter]      design tokens: dark and light values, and each component's optional overrides
  check [paths...]     catch unknown props and tokens, hand-built controls, raw colours and sizes (default: src)
  adopt [paths...]     how much of the app is on ygg-ui, and what else could be (default: src)
  init                 point this project's agent files at the commands above`;

const index = () => {
  if (!existsSync(join(DOCS, 'index.json'))) fail('No docs in this build of ygg-ui. In the library repo, run `yarn build`.');
  return JSON.parse(read(join(DOCS, 'index.json')));
};
const tokens = () => {
  if (!existsSync(join(DOCS, 'tokens.json'))) fail('No docs in this build of ygg-ui. In the library repo, run `yarn build`.');
  return JSON.parse(read(join(DOCS, 'tokens.json')));
};
const components = () => read(join(ROOT, 'COMPONENTS.md'));

function fail(message) {
  console.error(message);
  process.exit(1);
}

const FILLER = new Set(['a', 'an', 'and', 'for', 'in', 'of', 'on', 'or', 'the', 'to', 'with', 'component', 'ui', 'react']);

/** Other libraries' words for things here. */
const ALSO = [
  [/\b(modal|lightbox dialog|popup)\b/, ['Dialog']],
  [/\b(snackbar|notification|toast)s?\b/, ['ToastProvider', 'useToast']],
  [/\b(confirm|confirmation|are you sure)\b/, ['useConfirm', 'AlertDialog']],
  [/\b(multi ?select|tag select|multiple (choice|select)|select (many|multiple|several))\b/, ['MultiSelect', 'CheckboxGroup']],
  [/\b(autocomplete|auto complete|typeahead|searchable select|async select|select search)\b/, ['Combobox', 'MultiSelect']],
  [/\b(chip|pill|label badge)s?\b/, ['Tag', 'Badge']],
  [/\b(segmented|button group)\b/, ['ToggleGroup', 'Tabs']],
  [/\b(data ?grid|data ?table)\b/, ['Table']],
  [/\b(date range|range picker)\b/, ['DateRangePicker']],
  [/\b(time (picker|input|select)|clock)\b/, ['TimePicker']],
  [/\b(date ?time( ?(picker|input|local))?|date and time)\b/, ['DateTimePicker', 'DatePicker', 'TimePicker']],
  [/\b(month (picker|input|select)|expiry( date)?)\b/, ['MonthPicker']],
  [/\b(date (picker|input|select)|datepicker)\b/, ['DatePicker']],
  [/\b(otp|one time code|verification code)\b/, ['PinInput']],
  [/\b(slider)\b/, ['Range', 'RangeSlider', 'XYPad']],
  [/\b(drop ?zone|upload|file picker|drag and drop files?)\b/, ['FileUpload']],
  [/\b(loader|loading|busy)\b/, ['Spinner', 'Skeleton']],
  [/\b(side ?panel|off ?canvas)\b/, ['Drawer', 'Sheet']],
  [/\b(bottom sheet)\b/, ['Drawer', 'Sheet']],
  [/\b(kebab|action menu|dropdown menu|more menu)\b/, ['Dropdown', 'Menu', 'MenuItem']],
  [/\b(wizard|steps)\b/, ['Stepper']],
  [/\b(cover|poster|artwork|thumbnail|album|photo|picture|image|gallery)s?\b.*\b(tile|grid|wall|art|card|list|gallery|picker)s?\b|\b((book|album) cover|cover art|poster|thumbnail|select photo)s?\b/, ['MediaTile', 'Image', 'Grid']],
  [/\b(album|book|movie|film|artist|profile|player|detail|contact) (header|page|hero)\b/, ['MediaHeader']],
  [/\b(drag( handle| and drop|gable)?|reorder|sortable|grip)\b/, ['DragHandle', 'Row']],
  [/\b(file (button|picker|input)|choose a file|pick a file|import button)\b/, ['FileButton', 'FileUpload']],
  [/\b(filter (bar|row|toolbar)|filters|search and filter)\b/, ['FilterBar', 'SearchInput']],
  [/\b(side by side|two (fields|inputs|columns? form)|first (and )?last name|field row|inline fields)\b/, ['FormRow']],
  [/\b((divider|line|rule|separator) with (text|words?|label)|or (divider|separator))\b/, ['Divider']],
  [/\b(big|large|huge) (avatar|photo|portrait)\b/, ['Avatar', 'MediaHeader']],
  [/\b(scoreboard|score strip|stat (strip|row|tile)s?|totals)\b/, ['StatGroup', 'Stat']],
  [/\b(bar (list|row)s?|meters?|labell?ed bars?)\b/, ['Progress']],
  [/\b(facts|key value|details list)\b/, ['DescriptionList']],
  [/\b(tabular|aligned (numbers|figures|digits)|monospaced (numbers|digits))\b/, ['Text']],
  [/\b(card|boxed|bordered) (list|row)s?\b/, ['RowList', 'Row']],
  [/\b(bento|12 ?columns?|col ?span|column span)\b/, ['GridItem', 'Grid']],
  [/\b(cent(er|re)(ed)?|middle)\b/, ['Center', 'Cover', 'Container']],
  [/\b(full (screen|height|page)|splash|landing screen)\b/, ['Cover']],
  [/\b((horizontal|sideways) (scroll(er)?|list)|shelf|scroll snap)\b/, ['Reel', 'Carousel']],
  [/\b(full bleed|edge to edge|negative margin|break ?out)\b/, ['Bleed']],
  [/\b(hide on (mobile|phones?|desktop)|(mobile|desktop) only|responsive visibility|breakpoints?|media quer(y|ies))\b/, ['Show', 'useMediaQuery']],
  [/\b(notification (dot|count|badge)|unread( count)?)\b/, ['Indicator', 'Badge']],
  [/\b(inline edit(ing|or)?|click to edit|rename in place|editable (title|heading|name))\b/, ['EditableText', 'EditableCell']],
  [/\b(spoiler|read more|see more|expandable text)\b/, ['ShowMore', 'Collapsible']],
  [/\b(dual list|transfer( list)?|pick ?list)\b/, ['TransferList', 'MultiSelect']],
  [/\b(mentions?|at mention)\b/, ['MentionInput']],
  [/\b(chat|conversation|messages?|bubbles?|thread)\b/, ['MessageList', 'Message']],
  [/\b(before (and )?after|image compar(e|ison))\b/, ['CompareSlider']],
  [/\b(theme|dark mode)\b/, ['defineTheme', 'ThemeToggle', 'accentVars']],
];

/** Things people look for that aren't here, so nobody settles for the nearest wrong match. */
const NOT_HERE = [
  [/\b(chart|graph|plot|sparkline|histogram|heatmap|donut)s?\b/, 'Charts are in a sibling package, `@mozabes/ygg-charts`, which reads these tokens.'],
  [/\b(rich text|wysiwyg|markdown editor|text editor|code editor)\b/, 'No editor here. Use a dedicated one (TipTap, CodeMirror) and style it with the tokens; `Prose` sets finished text.'],
  [/\b(kanban|sortable list|reorder|drag and drop(?! files?)|drag to)\b/, 'No drag-and-drop reordering here. Build it from `Card` and `Stack` with a drag library.'],
  [/\b(map|geo)s?\b/, 'No maps here.'],
  [/\b(gantt|event calendar|scheduler|week view|agenda)\b/, 'No scheduler. `Calendar fill` with `renderDay` is a month view with marks on days.'],
  [/\b(signature|qr|barcode)\b/, 'Not here.'],
  [/\b(pivot|spreadsheet)\b/, 'No spreadsheet. `Table` sorts, selects, pages and expands rows; `EditableCell` edits one.'],
  [/\b(tree select|cascader)\b/, 'Not here. `TreeView`, `MultiSelect` and `Combobox` are the nearest.'],
];

const words = (text) => text.split(/(?<=[a-z0-9])(?=[A-Z])|[^A-Za-z0-9]+/).filter(Boolean).map((w) => w.toLowerCase());

function search(asked) {
  // `DataTable` is "data" and "table"; filler words would match nearly every line.
  const said = words(asked.join(' '));
  const terms = said.filter((w) => !FILLER.has(w));
  if (!terms.length) return false;
  const phrase = said.join(' ');
  // "confirmation" should find "confirm", "sorting" should find "sort".
  const patterns = terms.map((t) => new RegExp(`\\b${t.length > 4 ? t.replace(/(ations?|ing|ed|es|s)$/, '') : t}`, 'i'));
  const named = ALSO.flatMap(([pattern, names]) => (pattern.test(phrase) ? names : []));
  // A name counts for more than a description, and covering every word for more than either.
  const score = (name, text) => {
    const inName = patterns.filter((p) => p.test(words(name).join(' '))).length;
    const anywhere = patterns.filter((p) => p.test(`${words(name).join(' ')} ${text}`)).length;
    return { all: anywhere === patterns.length, n: inName * 3 + anywhere + (inName === words(name).length ? 2 : 0) + (named.includes(name) ? 20 - named.indexOf(name) : 0) };
  };
  const rank = (entries) => entries.map(([name, text, line]) => ({ ...score(name, text), name, line })).filter((e) => e.n > 0).sort((a, b) => b.n - a.n);

  const { summaries } = index();
  const parts = (line) => line.split(line.startsWith('|') ? ' | ' : ' — ')[0];
  const lines = rank(components().split('\n').filter((l) => /^(- |\| )/.test(l)).map((l) => [parts(l), l, l]));
  const described = rank(Object.entries(summaries).map(([name, text]) => [name, text, `- ${name}: ${text.split(/(?<=\.) /)[0]}`]));
  const missing = NOT_HERE.filter(([pattern]) => pattern.test(phrase)).map(([, say]) => say);
  if (missing.length) console.log(`${missing.join('\n')}\n`);
  if (!lines.length && !described.length) return missing.length > 0;
  const sure = named.length > 0 || described.some((e) => e.all) || lines.some((e) => e.all);
  if (!missing.length && !sure) console.log(`Nothing here covers all of "${asked.join(' ')}". The nearest, which may not be what you need:\n`);
  if (described.length) console.log(`Components:\n${described.slice(0, 5).map((e) => e.line).join('\n')}`);
  if (lines.length) console.log(`${described.length ? '\n' : ''}From the index:\n${lines.slice(0, 5).map((e) => e.line).join('\n')}`);
  console.log('\nRead one with `ygg-ui docs <Name>`.');
  return true;
}

/** Exports a typo or two away. */
function near(name, names) {
  const lower = name.toLowerCase();
  const allowed = Math.min(3, Math.max(1, Math.floor(name.length / 3)));
  return names.map((n) => [distance(lower, n.toLowerCase()), n]).filter(([d]) => d <= allowed).sort((a, b) => a[0] - b[0]).slice(0, 3).map(([, n]) => n);
}

/** Names people reach for that are a provider and a hook, or live under another name. */
const ALIASES = { toast: ['ToastProvider', 'useToast'], confirm: ['ConfirmProvider', 'useConfirm'], typography: ['Heading', 'Text'] };

function docs(asked) {
  const names = asked.flatMap((n) => ALIASES[n.toLowerCase()] ?? n);
  if (!names.length) {
    console.log(components().split('\n## Index\n')[1].split('\n## ')[0].trim());
    console.log('\nProps and examples: `ygg-ui docs <Name...>`.');
    return;
  }
  const { exports, files, icons } = index();
  let missing = false;
  const printed = names.flatMap((asked) => {
    const lower = asked.toLowerCase();
    // Exact spelling first: `FormatDate` and `formatDate` are different things.
    const name = exports.find((n) => n === asked) ?? exports.find((n) => n.toLowerCase() === lower) ?? (icons.some((n) => n.toLowerCase() === lower) ? 'Icon' : undefined);
    if (name) return [read(join(DOCS, files[name])).trim()];
    missing = true;
    const close = near(asked.replace(/Props$/, ''), exports);
    console.error(`No export called "${asked}".${close.length ? ` Did you mean ${close.join(', ')}?` : ''}`);
    if (!close.length && !search([asked.replace(/Props$/, '')])) console.error('Nothing similar. `ygg-ui docs` lists everything.');
    return [];
  });
  console.log(printed.join('\n\n---\n\n'));
  if (missing) process.exitCode = 1;
}

/** One of a folder of compiled examples, or the list of them. */
function example(kind, command, name) {
  const dir = join(DOCS, kind);
  const all = readdirSync(dir).map((f) => f.replace(/\.tsx$/, ''));
  if (name && all.includes(name)) return console.log(read(join(dir, `${name}.tsx`)));
  if (name) console.error(`No ${command} called "${name}".`);
  // Each one starts with a one-line comment saying what it is.
  console.log(all.map((r) => `${r.padEnd(16)} ${read(join(dir, `${r}.tsx`)).split('\n')[0].replace(/^\/\/ */, '')}`).join('\n'));
  console.log(`\nPrint one with \`ygg-ui ${command} <name>\`.`);
  if (name) process.exitCode = 1;
}

function layout(name) {
  if (!name) console.log(read(join(ROOT, 'LAYOUT.md')));
  example('layouts', 'layout', name);
}

function targetsOf(paths) {
  const targets = paths.length ? paths : [existsSync('src') ? 'src' : '.'];
  for (const path of targets) if (!existsSync(path)) fail(`No such path: ${path}`);
  return targets;
}

function runAdopt(args) {
  const all = args.includes('--all');
  const { could, own, used } = adopt(targetsOf(args.filter((a) => !a.startsWith('--'))), index().exports);
  const byFile = Map.groupBy(could, (c) => c.file);
  for (const [file, entries] of [...byFile].sort((a, b) => b[1].length - a[1].length)) {
    console.log(`${file}  ${entries.length}`);
    for (const [use, same] of [...Map.groupBy(entries, (e) => e.use)].sort((a, b) => b[1].length - a[1].length)) {
      const whats = [...new Set(same.map((e) => e.what))].join(' ');
      console.log(`  ${use}: ${whats}, ${[...new Set(same.map((e) => e.why))].join('; ')} (line${same.length > 1 ? 's' : ''} ${same.map((e) => e.line).join(', ')})`);
    }
    console.log('');
  }
  if (all && own.length) console.log(`The app's own styling, left alone:\n${own.map((o) => `  ${o.file}:${o.line}  ${o.what}`).join('\n')}\n`);
  const on = [...used.values()].reduce((a, b) => a + b, 0);
  const total = on + could.length;
  console.log(`On ygg-ui: ${on} elements. Could be: ${could.length}. The app's own styling: ${own.length}${own.length && !all ? ' (list with --all)' : ''}.`);
  if (total) console.log(`${Math.floor((on / total) * 100)}% of what could be ygg-ui is.`);
  if (could.length) console.log('These are suggestions: `ygg-ui docs <Name>` first. Mark what should stay with `ygg-allow`, or a whole file with `ygg-allow-file`.');
}

function runCheck(paths) {
  const targets = targetsOf(paths);
  const { theme, component, internal } = tokens();
  const full = (names) => names.map((n) => `--ygg-${n}`);
  const { found, scanned } = check(targets, { known: full([...Object.keys(theme), ...Object.keys(component)]), internal: full(internal), api: JSON.parse(read(join(DOCS, 'props.json'))) });
  for (const f of found) console.log(`${f.file}:${f.line}  ${f.severity}  ${f.rule}  ${f.message}`);
  const errors = found.filter((f) => f.severity === 'error').length;
  console.log(`${found.length ? '\n' : ''}${scanned} files checked: ${errors} errors, ${found.length - errors} warnings.`);
  const more = adopt(targets, index().exports).could.length;
  if (more) console.log(`Could also be ygg-ui: ${more} element${more === 1 ? '' : 's'}. \`ygg-ui adopt\` lists them.`);
  if (errors) process.exitCode = 1;
}

function listTokens(filter) {
  const { theme, component } = tokens();
  const matches = (n) => !filter || n.includes(filter.replace(/^--(ygg-)?/, ''));
  const rows = [];
  const ramps = new Map();
  for (const [name, [dark, light]] of Object.entries(theme)) {
    if (!matches(name)) continue;
    const ramp = name.match(/^(color-[a-z]+)-(\d+)$/);
    // Unfiltered, a ramp is one line; `ygg-ui tokens color-primary` spells it out.
    if (ramp && !filter) ramps.set(ramp[1], [...(ramps.get(ramp[1]) ?? []), ramp[2]]);
    else rows.push([name, light === undefined || light === dark ? dark : `${dark}  |  ${light}`]);
  }
  const optional = Object.entries(component).filter(([n]) => matches(n));
  if (!rows.length && !ramps.size && !optional.length) {
    const close = near(filter, [...new Set([...Object.keys(theme), ...Object.keys(component)].flatMap((n) => [n, ...n.split('-')]))].filter((n) => n.length > 2));
    return fail(`No token contains "${filter}".${close.length ? ` Try \`ygg-ui tokens ${close[0]}\`.` : ''}`);
  }
  const width = Math.max(...[...rows, ...optional].map(([n]) => n.length), 0) + 8;
  const print = (list) => list.map(([n, v]) => `${`--ygg-${n}`.padEnd(width)}${v}`).join('\n');
  const sections = [];
  if (rows.length) sections.push(`Theme tokens: dark  |  light, or one value for both\n\n${print(rows)}`);
  if (ramps.size) sections.push(`Colour ramps. Prefer the text, surface, tint and fill tokens, which change with the theme\n\n${[...ramps].map(([n, steps]) => `--ygg-${n}-{${steps.join(',')}}`).join('\n')}`);
  if (optional.length) sections.push(`Component overrides: unset, so each falls back to what is shown\n\n${print(optional)}`);
  console.log(sections.join('\n\n'));
}

const START = '<!-- ygg-ui:start -->';
const END = '<!-- ygg-ui:end -->';
// A tsconfig that only points at others (Vite's template) checks no files without `-b`, and says nothing.
const TYPECHECK = existsSync('tsconfig.json') && /"references"/.test(read('tsconfig.json')) ? 'tsc -b --noEmit' : 'tsc --noEmit';
const POINTER = `${START}
## UI

Build UI with \`@mozabes/ygg-ui\`. Look before you write a component.

- Find one: \`npx --no-install ygg-ui search <what you're building>\`, or \`... ygg-ui docs\` for all
- Before using one: \`npx --no-install ygg-ui docs Table Dialog\` (props, types, a compiled example)
- Starting a screen: \`npx --no-install ygg-ui recipe\`
- Laying one out, or making it work on a phone: \`npx --no-install ygg-ui layout\`
- Token names: \`npx --no-install ygg-ui tokens spacing\`
- After editing UI: \`npx --no-install ${TYPECHECK} && npx --no-install ygg-ui check\`
- After moving a screen to ygg-ui: \`npx --no-install ygg-ui adopt\` lists what is still hand-made
- Setup and rules: \`node_modules/@mozabes/ygg-ui/AGENTS.md\`
${END}`;

function init() {
  const write = (file) => {
    const before = existsSync(file) ? read(file) : '';
    const from = before.indexOf(START);
    const to = before.indexOf(END);
    const after =
      from !== -1 && to > from
        ? before.slice(0, from) + POINTER + before.slice(to + END.length)
        : `${before}${before && !before.endsWith('\n\n') ? (before.endsWith('\n') ? '\n' : '\n\n') : ''}${POINTER}\n`;
    if (after === before) return console.log(`${file}: already up to date`);
    writeFileSync(file, after);
    console.log(`${file}: ${before ? 'updated' : 'created'}`);
  };
  const present = ['AGENTS.md', 'CLAUDE.md'].filter(existsSync);
  if (present.length) present.forEach(write);
  else {
    write('AGENTS.md');
    writeFileSync('CLAUDE.md', '@AGENTS.md\n');
    console.log('CLAUDE.md: created (imports AGENTS.md)');
  }
  if (existsSync('package.json')) {
    const pkg = JSON.parse(read('package.json'));
    if (!pkg.scripts?.['check:ui']) {
      pkg.scripts = { ...pkg.scripts, 'check:ui': 'ygg-ui check' };
      writeFileSync('package.json', `${JSON.stringify(pkg, null, 2)}\n`);
      console.log('package.json: added the check:ui script');
    }
  }
}

const [command, ...args] = process.argv.slice(2);
const commands = {
  docs: () => docs(args),
  search: () => (args.length ? search(args) || fail('Nothing matches. `ygg-ui docs` lists everything.') : fail('ygg-ui search <words...>')),
  recipe: () => example('recipes', 'recipe', args[0]),
  layout: () => layout(args[0]),
  tokens: () => listTokens(args[0]),
  check: () => runCheck(args),
  adopt: () => runAdopt(args),
  init,
};

if (Object.hasOwn(commands, command ?? '')) commands[command]();
else {
  console.log(HELP);
  if (command && command !== 'help' && command !== '--help') process.exitCode = 1;
}
