#!/usr/bin/env node
// The command line agents (and people) use against the installed package. Node built-ins only.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { check } from './check.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DOCS = join(ROOT, 'dist/docs');
const read = (path) => readFileSync(path, 'utf8');

const HELP = `ygg-ui <command>

  docs                 every component, one line each
  docs <Name...>       props, types and an example for each name
  search <words...>    find a component by what you are building
  recipe [name]        whole screens to start from
  tokens [filter]      design token names
  check [paths...]     catch unknown tokens, hand-built controls, raw colours (default: src)
  init                 point this project's agent files at the commands above`;

const index = () => {
  if (!existsSync(join(DOCS, 'index.json'))) fail('No docs in this build of ygg-ui. In the library repo, run `yarn build`.');
  return JSON.parse(read(join(DOCS, 'index.json')));
};
const tokens = () => [...new Set(read(join(ROOT, 'dist/ygg.css')).match(/--ygg-[a-z0-9-]*[a-z0-9]/g))].sort();
const components = () => read(join(ROOT, 'COMPONENTS.md'));

function fail(message) {
  console.error(message);
  process.exit(1);
}

const FILLER = new Set(['a', 'an', 'and', 'for', 'in', 'of', 'on', 'or', 'the', 'to', 'with']);

function search(words) {
  // `DataTable` is "data" and "table"; filler words would match nearly every line.
  const terms = words
    .flatMap((w) => w.split(/(?<=[a-z])(?=[A-Z])|[\s-]+/))
    .map((w) => w.toLowerCase().replace(/[^a-z0-9]/g, ''))
    .filter((w) => w && !FILLER.has(w));
  if (!terms.length) return false;
  // "confirmation" should find "confirm", "sorting" should find "sort".
  const patterns = terms.map((t) => new RegExp(`\\b${t.length > 4 ? t.replace(/(ations?|ing|ed|es|s)$/, '') : t}`, 'i'));
  // Names count double against descriptions.
  const score = (name, text) => patterns.reduce((n, p) => n + (p.test(text) ? 1 : 0) + (p.test(name) ? 1 : 0), 0);
  const ranked = (entries) =>
    entries
      .map(([name, text, line]) => [score(name, text), line])
      .filter(([n]) => n > 0)
      .sort((a, b) => b[0] - a[0])
      .map(([, line]) => line);

  const { summaries } = index();
  const parts = (line) => line.split(line.startsWith('|') ? ' | ' : ' — ')[0];
  const lines = ranked(components().split('\n').filter((l) => /^(- |\| )/.test(l)).map((l) => [parts(l), l, l]));
  const described = ranked(Object.entries(summaries).map(([name, text]) => [name, text, `- ${name}: ${text.split(/(?<=\.) /)[0]}`]));
  if (!lines.length && !described.length) return false;
  if (described.length) console.log(`Components:\n${described.slice(0, 5).join('\n')}`);
  if (lines.length) console.log(`${described.length ? '\n' : ''}From the index:\n${lines.slice(0, 5).join('\n')}`);
  console.log('\nRead one with `ygg-ui docs <Name>`.');
  return true;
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
    console.error(`No export called "${asked}".`);
    if (!search([asked.replace(/Props$/, '')])) console.error('Nothing similar. `ygg-ui docs` lists everything.');
    return [];
  });
  console.log(printed.join('\n\n---\n\n'));
  if (missing) process.exitCode = 1;
}

function recipe(name) {
  const dir = join(DOCS, 'recipes');
  const all = readdirSync(dir).map((f) => f.replace(/\.tsx$/, ''));
  if (name && all.includes(name)) return console.log(read(join(dir, `${name}.tsx`)));
  if (name) console.error(`No recipe called "${name}".`);
  // Each recipe starts with a one-line comment saying what it is.
  console.log(all.map((r) => `${r.padEnd(14)} ${read(join(dir, `${r}.tsx`)).split('\n')[0].replace(/^\/\/ */, '')}`).join('\n'));
  console.log('\nPrint one with `ygg-ui recipe <name>`.');
  if (name) process.exitCode = 1;
}

function runCheck(paths) {
  const targets = paths.length ? paths : [existsSync('src') ? 'src' : '.'];
  for (const path of targets) if (!existsSync(path)) fail(`No such path: ${path}`);
  const { found, scanned } = check(targets, tokens());
  for (const f of found) console.log(`${f.file}:${f.line}  ${f.severity}  ${f.rule}  ${f.message}`);
  const errors = found.filter((f) => f.severity === 'error').length;
  console.log(`${found.length ? '\n' : ''}${scanned} files checked: ${errors} errors, ${found.length - errors} warnings.`);
  if (errors) process.exitCode = 1;
}

const START = '<!-- ygg-ui:start -->';
const END = '<!-- ygg-ui:end -->';
const POINTER = `${START}
## UI

Build UI with \`@mozabes/ygg-ui\`. Look before you write a component.

- Find one: \`npx --no-install ygg-ui search <what you're building>\`, or \`... ygg-ui docs\` for all
- Before using one: \`npx --no-install ygg-ui docs Table Dialog\` (props, types, a compiled example)
- Starting a screen: \`npx --no-install ygg-ui recipe\`
- Token names: \`npx --no-install ygg-ui tokens spacing\`
- After editing UI: \`npx --no-install tsc --noEmit && npx --no-install ygg-ui check\`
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
  recipe: () => recipe(args[0]),
  tokens: () => console.log(tokens().filter((t) => !args[0] || t.includes(args[0])).join('\n') || `No token contains "${args[0]}".`),
  check: () => runCheck(args),
  init,
};

if (Object.hasOwn(commands, command ?? '')) commands[command]();
else {
  console.log(HELP);
  if (command && command !== 'help' && command !== '--help') process.exitCode = 1;
}
