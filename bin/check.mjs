// `ygg-ui check`: catches what the type checker can't. A token name that doesn't exist, a control
// built by hand that the library already has, a browser dialog, a colour or size typed in by hand.
// Text-based on purpose, so it needs nothing installed. `ygg-allow` on a line (or the line above)
// silences it.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, relative } from 'node:path';

const SKIP = new Set(['node_modules', 'dist', 'build', 'coverage', '.git', '.next', 'out']);
const CODE = new Set(['.tsx', '.jsx', '.ts', '.js']);

function files(path) {
  if (statSync(path).isFile()) return [path];
  return readdirSync(path, { withFileTypes: true }).flatMap((e) => {
    if (e.isDirectory()) return SKIP.has(e.name) ? [] : files(join(path, e.name));
    const ext = extname(e.name);
    return (CODE.has(ext) || ext === '.css') && !e.name.endsWith('.d.ts') ? [join(path, e.name)] : [];
  });
}

/** Blank out comments (and, optionally, template literals) without moving any line. */
function blank(source, { css = false, templates = false } = {}) {
  let out = '';
  let i = 0;
  const erase = (to) => {
    out += source.slice(i, to).replace(/[^\n]/g, ' ');
    i = to;
  };
  const until = (mark, from) => {
    const at = source.indexOf(mark, from);
    return at === -1 ? source.length : at + mark.length;
  };
  while (i < source.length) {
    const c = source[i];
    if (c === '/' && source[i + 1] === '*') erase(until('*/', i + 2));
    else if (!css && c === '/' && source[i + 1] === '/') {
      const end = source.indexOf('\n', i);
      erase(end === -1 ? source.length : end);
    } else if (c === '"' || c === "'" || c === '`') {
      let j = i + 1;
      // A quote that isn't closed on its line is an apostrophe in JSX text, not a string.
      while (j < source.length && source[j] !== c && (c === '`' || source[j] !== '\n')) j += source[j] === '\\' ? 2 : 1;
      const closed = source[j] === c;
      if (!closed) {
        out += c;
        i += 1;
      } else if (c === '`' && templates) erase(j + 1);
      else {
        out += source.slice(i, j + 1);
        i = j + 1;
      }
    } else {
      out += c;
      i += 1;
    }
  }
  return out;
}

function distance(a, b) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
}

const ELEMENTS = {
  button: 'Button (or Toggle, CopyButton)',
  select: 'Select, or Combobox for long lists',
  textarea: 'Textarea',
  dialog: 'Dialog, Drawer or AlertDialog',
  table: 'Table for data, SimpleTable for markup you write',
  progress: 'Progress',
  details: 'Details or Accordion',
  fieldset: 'Fieldset',
};
const INPUTS = {
  checkbox: 'Checkbox or Switch',
  radio: 'Radio or RadioGroup',
  range: 'Range or RangeSlider',
  file: 'FileUpload',
  search: 'SearchInput',
  password: 'PasswordInput',
  number: 'NumberInput',
  date: 'DatePicker',
  color: 'ColorPicker',
};
const OTHER_LIBRARIES = /from\s+['"](@mui\/|antd['"/]|@chakra-ui\/|@radix-ui\/|@headlessui\/|@mantine\/|react-bootstrap)/g;
const LENGTH = /(^|[\s(,])-?(?!0(px|rem|em)\b)\d*\.?\d+(px|rem|em)\b/;

export function check(paths, tokens) {
  const known = new Set(tokens);
  const found = [];
  const scanned = paths.flatMap(files);

  for (const file of scanned) {
    const source = readFileSync(file, 'utf8');
    const raw = source.split('\n');
    const css = file.endsWith('.css');
    const text = blank(source, { css });
    const lineAt = (index) => text.slice(0, index).split('\n').length;
    const report = (index, severity, rule, message) => {
      const line = lineAt(index);
      if (raw[line - 1]?.includes('ygg-allow') || raw[line - 2]?.includes('ygg-allow')) return;
      found.push({ file: relative(process.cwd(), file), line, severity, rule, message });
    };
    const each = (pattern, in_, visit) => {
      for (const match of in_.matchAll(pattern)) visit(match);
    };

    // Names built at runtime (`--ygg-color-${role}-500`) end in `-` and are left alone.
    each(/--ygg-[a-z0-9-]+(?![a-z0-9-]|\$\{|\{)/g, text, (m) => {
      const name = m[0];
      if (known.has(name) || name.endsWith('-')) return;
      const near = [...known].map((k) => [distance(name, k), k]).sort((a, b) => a[0] - b[0])[0];
      const hint = near && near[0] <= 4 ? ` Did you mean ${near[1]}?` : ' List them with `ygg-ui tokens`.';
      report(m.index, 'error', 'unknown-token', `${name} is not a ygg-ui token, so it has no value.${hint}`);
    });

    if (file.endsWith('.module.css')) {
      each(/(?<![\w-])(#[0-9a-fA-F]{3,8}\b|(?:rgba?|hsla?|oklch|oklab)\()/g, text, (m) =>
        report(m.index, 'error', 'raw-color', 'Use a --ygg-* colour token (text, surface, panel, tint) so it survives a theme change.'),
      );
      each(/(?<![\w-])(margin|padding|gap|row-gap|column-gap|font-size|border-radius)[\w-]*\s*:\s*([^;}]+)/g, text, (m) => {
        if (!LENGTH.test(m[2].replace(/var\([^)]*\)/g, ''))) return;
        const family = m[1] === 'font-size' ? 'font-size' : m[1] === 'border-radius' ? 'border-radius' : 'spacing';
        report(m.index, 'error', 'raw-size', `Use a --ygg-${family}-* token instead of a literal length.`);
      });
      each(/(?<![\w-])(text-overflow|-webkit-line-clamp)\s*:/g, text, (m) => report(m.index, 'warning', 'use-lines', 'Use <Text lines={n}> instead of truncating by hand.'));
    }
    if (css) continue;

    const markup = blank(source, { templates: true });
    if (/\.[jt]sx$/.test(file)) {
      for (const [element, use] of Object.entries(ELEMENTS)) {
        each(new RegExp(`<${element}(?=[\\s/>])`, 'g'), markup, (m) => report(m.index, 'error', 'hand-built', `<${element}>: use ${use}.`));
      }
      each(/<input(?=[\s/>])[^<]*/g, markup, (m) => {
        const type = m[0].match(/type=["']([\w-]+)["']/)?.[1];
        if (type !== 'hidden') report(m.index, 'error', 'hand-built', `<input>: use ${INPUTS[type] ?? 'Input'}.`);
      });
      each(/<a\s[^<]*?href=["']\.?\//g, markup, (m) => {
        if (!/target=/.test(m[0])) report(m.index, 'error', 'hand-built', '<a> to an app route: use Link or Button href, so the router handles it.');
      });
      each(/<h[1-6](?=[\s/>])/g, markup, (m) => report(m.index, 'warning', 'hand-built', 'Use <Heading level={n}>.'));
      each(/style=\{\{[^}]*display:\s*['"](flex|grid)['"]/g, markup, (m) => report(m.index, 'warning', 'hand-built', 'Inline layout: use Stack, Row or Grid.'));
    }
    each(/\bwindow\.(confirm|alert|prompt)\s*\(|(?<![\w.$])(alert|prompt)\s*\(/g, markup, (m) => {
      const kind = m[1] ?? m[2];
      const use = kind === 'confirm' ? 'AlertDialog or useConfirm' : kind === 'alert' ? 'useToast or AlertDialog' : 'Dialog with an Input';
      report(m.index, 'error', 'browser-dialog', `window.${kind}: use ${use}.`);
    });
    // Only inline styles: colours held as data (a swatch list, a theme preset) are legitimate.
    each(/style=\{\{[^}]*\}\}/g, markup, (style) => {
      const literal = style[0].match(/\b(color|background|backgroundColor|borderColor)\s*:\s*['"](#[0-9a-fA-F]{3,8}|rgba?\()/);
      if (literal) report(style.index + literal.index, 'error', 'raw-color', 'Use cssVar() or a var(--ygg-*) token instead of a literal colour.');
    });
    each(OTHER_LIBRARIES, markup, (m) => report(m.index, 'error', 'other-library', 'Another component library: ygg-ui covers this. See `ygg-ui search`.'));
  }

  found.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line);
  return { found, scanned: scanned.length };
}
