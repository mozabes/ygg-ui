// `ygg-ui check`: catches what the type checker can't. A token name that doesn't exist, a control
// built by hand that the library already has, a browser dialog, a colour or size typed in by hand.
// Text-based on purpose, so it needs nothing installed. `ygg-allow` on a line (or the line above)
// silences it.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, relative } from 'node:path';

const SKIP = new Set(['node_modules', 'dist', 'build', 'coverage', '.git', '.next', 'out']);
const CODE = new Set(['.tsx', '.jsx', '.ts', '.js']);

export function files(path) {
  if (statSync(path).isFile()) return [path];
  return readdirSync(path, { withFileTypes: true }).flatMap((e) => {
    if (e.isDirectory()) return SKIP.has(e.name) ? [] : files(join(path, e.name));
    const ext = extname(e.name);
    return (CODE.has(ext) || ext === '.css') && !e.name.endsWith('.d.ts') ? [join(path, e.name)] : [];
  });
}

/** Blank out comments without moving anything. `templates` also blanks code held as text: template literals, and strings with a tag in them. */
export function blank(source, { css = false, templates = false } = {}) {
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
      } else if (templates && (c === '`' || (/[:=(,[?]\s*$/.test(source.slice(Math.max(0, i - 40), i)) && /<\/?[a-zA-Z]/.test(source.slice(i, j))))) erase(j + 1);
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

export function distance(a, b) {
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
  file: 'FileButton or FileUpload',
  search: 'SearchInput',
  password: 'PasswordInput',
  number: 'NumberInput',
  date: 'DatePicker',
  time: 'TimePicker',
  color: 'ColorPicker',
};
/** ARIA roles that mean "I am building this widget by hand". */
const ROLES = {
  button: 'Button',
  link: 'Link',
  dialog: 'Dialog, Drawer or Popover',
  alertdialog: 'AlertDialog or useConfirm',
  tab: 'Tabs',
  tablist: 'Tabs',
  menu: 'Dropdown with Menu and MenuItem',
  menuitem: 'Menu and MenuItem',
  switch: 'Switch',
  checkbox: 'Checkbox',
  radio: 'RadioGroup',
  radiogroup: 'RadioGroup',
  slider: 'Range, RangeSlider or XYPad',
  combobox: 'Combobox or MultiSelect',
  listbox: 'Select, Combobox or MultiSelect',
  tooltip: 'Tooltip',
  progressbar: 'Progress',
  spinbutton: 'NumberInput',
  tree: 'TreeView',
};
/** Tokens that used to exist and did nothing, or have a better name. */
const GONE = {
  '--ygg-secondary-text-color': '--ygg-text-muted',
  '--ygg-card-padding': '--ygg-card-body-padding',
  '--ygg-input-filled-background-color': '--ygg-surface-raised-color',
  '--ygg-input-filled-background-color-hover': '--ygg-surface-raised-color-hover',
  '--ygg-input-focus-ring-offset': '--ygg-focus-wash',
  '--ygg-input-focus-ring-color': '--ygg-focus-wash',
  '--ygg-focus-ring-width': '--ygg-focus-wash',
};
const NAMED = 'aliceblue|antiquewhite|aqua|aquamarine|azure|beige|bisque|black|blanchedalmond|blue|blueviolet|brown|burlywood|cadetblue|chartreuse|chocolate|coral|cornflowerblue|cornsilk|crimson|cyan|dark(?:blue|cyan|goldenrod|gray|green|grey|khaki|magenta|olivegreen|orange|orchid|red|salmon|seagreen|slateblue|slategray|slategrey|turquoise|violet)|deeppink|deepskyblue|dimgray|dimgrey|dodgerblue|firebrick|floralwhite|forestgreen|fuchsia|gainsboro|ghostwhite|gold|goldenrod|gray|green|greenyellow|grey|honeydew|hotpink|indianred|indigo|ivory|khaki|lavender|lavenderblush|lawngreen|lemonchiffon|light(?:blue|coral|cyan|gray|green|grey|pink|salmon|seagreen|skyblue|slategray|slategrey|steelblue|yellow)|lime|limegreen|linen|magenta|maroon|medium(?:aquamarine|blue|orchid|purple|seagreen|slateblue|springgreen|turquoise|violetred)|midnightblue|mintcream|mistyrose|moccasin|navajowhite|navy|oldlace|olive|olivedrab|orange|orangered|orchid|palegoldenrod|palegreen|paleturquoise|palevioletred|papayawhip|peachpuff|peru|pink|plum|powderblue|purple|rebeccapurple|red|rosybrown|royalblue|saddlebrown|salmon|sandybrown|seagreen|seashell|sienna|silver|skyblue|slateblue|slategray|slategrey|snow|springgreen|steelblue|tan|teal|thistle|tomato|turquoise|violet|wheat|white|whitesmoke|yellow|yellowgreen';
const COLOR = new RegExp(`(?<![\\w-])(#[0-9a-fA-F]{3,8}\\b|(?:rgba?|hsla?|oklch|oklab)\\(|(?:${NAMED})(?![\\w-]))`, 'i');
const COLOR_PROP = /^(color|background|backgroundColor|background-color|border\w*|border-[\w-]+|outline|outlineColor|outline-color|fill|stroke|boxShadow|box-shadow|textShadow|text-shadow|caretColor|caret-color|accentColor|accent-color|textDecorationColor|text-decoration-color)$/;
const SIZE_PROP = /^(margin|padding|gap|rowGap|columnGap|fontSize|borderRadius)/;
const RAMP = /var\(\s*--ygg-color-(primary|success|warning|danger|info|neutral)-\d+/;
const UTILITY = /^(?:(?:sm|md|lg|xl|hover|focus|dark):)*(?:-?(?:p|m)[trblxy]?-(?:\d|px|auto)\S*|(?:gap|space-[xy]|w|h|min-[wh]|max-[wh]|size|z|top|left|right|bottom|inset)-(?:\d|full|screen|auto|px)\S*|(?:text|bg|border|ring|fill|stroke|from|to)-(?:white|black|[a-z]+-\d{2,3})\S*|text-(?:xs|sm|base|lg|[2-9]?xl|center)|font-(?:medium|semibold|bold|normal)|rounded(?:-(?:sm|md|lg|xl|2xl|3xl|full))?|items-(?:start|center|end)|justify-(?:start|center|end|between)|flex(?:-(?:col|row|1|wrap))?|grid(?:-cols-\d+)?|shadow(?:-(?:sm|md|lg|xl))?)$/;

/** From an opening bracket to just past the one that closes it, skipping strings. */
export function balanced(text, open) {
  const pairs = { '{': '}', '(': ')', '[': ']' };
  const close = pairs[text[open]];
  let depth = 0;
  for (let i = open; i < text.length; i++) {
    const c = text[i];
    if (c === '"' || c === "'" || c === '`') {
      const end = text.indexOf(c, i + 1);
      if (end !== -1 && (c === '`' || !text.slice(i, end).includes('\n'))) i = end;
    } else if (c === text[open]) depth++;
    else if (c === close && --depth === 0) return i + 1;
  }
  return text.length;
}

/** The opening tags of the given elements, with everything up to their `>` (arrow functions included). */
export function* tags(markup, names) {
  // `Ref<Row>` is a type, not an element.
  for (const m of markup.matchAll(new RegExp(`(?<![\\w$])<(${names})(?=[\\s/>])`, 'g'))) {
    let i = m.index + m[0].length;
    while (i < markup.length && markup[i] !== '>') {
      const quoted = /["']/.test(markup[i]) ? markup.indexOf(markup[i], i + 1) : -1;
      i = markup[i] === '{' ? balanced(markup, i) : quoted !== -1 ? quoted + 1 : i + 1;
    }
    yield { name: m[1], index: m.index, attrs: markup.slice(m.index + m[0].length, i) };
  }
}

/** Style objects: `style={{…}}`, `const x: CSSProperties = {…}`, and `const x = {…}` used as `style={x}`. */
function* styleObjects(code) {
  for (const m of code.matchAll(/style=\{(?=\{)/g)) yield [m.index + m[0].length, balanced(code, m.index + m[0].length)];
  const used = new Set([...code.matchAll(/style=\{\s*(?:\{\s*\.\.\.)?([A-Za-z_$][\w$]*)/g)].map((m) => m[1]));
  for (const m of code.matchAll(/(?:const|let)\s+([A-Za-z_$][\w$]*)\s*(:[^=]*)?=\s*(?=\{)/g)) {
    if (/CSSProperties|StyleWithVars/.test(m[2] ?? '') || used.has(m[1])) yield [m.index + m[0].length, balanced(code, m.index + m[0].length)];
  }
}

/** Local name → exported name, for everything a file imports from ygg-ui. */
export function imported(code) {
  const names = new Map();
  for (const m of code.matchAll(/import\s+(?!type\b)\{([^}]*)\}\s*from\s*['"]@mozabes\/ygg-ui['"]/g)) {
    for (const part of m[1].split(',')) {
      const [, name, as] = part.trim().match(/^(?!type\s)(\w+)(?:\s+as\s+(\w+))?$/) ?? [];
      if (name) names.set(as ?? name, name);
    }
  }
  return names;
}

/** The attribute names of an opening tag, and whether it spreads anything. */
export function attributes(attrs) {
  const names = [];
  let spread = false;
  for (let i = 0; i < attrs.length; ) {
    if (attrs[i] === '{') {
      spread ||= /^\{\s*\.\.\./.test(attrs.slice(i));
      i = balanced(attrs, i);
      continue;
    }
    const name = attrs.slice(i).match(/^[A-Za-z_][\w-]*/)?.[0];
    if (!name) {
      i += 1;
      continue;
    }
    names.push(name);
    i += name.length;
    const value = attrs.slice(i).match(/^\s*=\s*/)?.[0];
    if (!value) continue;
    i += value.length;
    const end = attrs[i] === '{' ? balanced(attrs, i) : attrs.indexOf(attrs[i], i + 1) + 1;
    i = end > i ? end : attrs.length;
  }
  return { names, spread };
}

const OTHER_LIBRARIES = /from\s+['"](@mui\/|antd['"/]|@chakra-ui\/|@radix-ui\/|@headlessui\/|@mantine\/|react-bootstrap)/g;
const LENGTH = /(^|[\s(,])-?(?!0(px|rem|em)\b)\d*\.?\d+(px|rem|em)\b/;

/** `known` and `internal` are token names with their `--ygg-` prefix; `api` is `props.json` from the docs build. */
export function check(paths, { known: names, internal: own, api }) {
  const known = new Set(names);
  const internal = new Set(own);
  const found = [];
  const scanned = paths.flatMap(files);

  // A name the app both sets and reads works, it just looks like ours. One only set is a typo.
  const set = new Set();
  const read = new Set();
  for (const file of scanned) {
    const text = blank(readFileSync(file, 'utf8'), { css: file.endsWith('.css') });
    for (const m of text.matchAll(/(--ygg-[a-z0-9-]+)['"]?\s*:/g)) set.add(m[1]);
    for (const m of text.matchAll(/var\(\s*(--ygg-[a-z0-9-]+)/g)) read.add(m[1]);
  }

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
      if (internal.has(name)) {
        report(m.index, 'warning', 'internal-token', `${name} is set by a component for its own CSS and can change. Use a prop or a public token (\`ygg-ui tokens\`).`);
        return;
      }
      if (GONE[name]) return report(m.index, 'error', 'unknown-token', `${name} does nothing. Use ${GONE[name]}.`);
      if (set.has(name) && read.has(name)) {
        report(m.index, 'warning', 'own-token', `${name} is this app's own property. Name it without \`ygg-\`, so it isn't taken for a design token.`);
        return;
      }
      const near = [...known].map((k) => [distance(name, k), k]).sort((a, b) => a[0] - b[0])[0];
      const hint = near && near[0] <= 4 ? ` Did you mean ${near[1]}?` : ' List them with `ygg-ui tokens`.';
      report(m.index, 'error', 'unknown-token', `${name} is not a ygg-ui token, so it has no value.${hint}`);
    });

    if (file.endsWith('.module.css')) {
      each(/(?<![\w-])(--[\w-]+|[a-z-]+)\s*:\s*([^;{}]+)(?=[;}])/g, text, (m) => {
        const value = m[2].replace(/var\([^()]*\)/g, (v) => (RAMP.test(v) ? v : ' '));
        const at = m.index + m[0].length - m[2].length;
        if ((m[1].startsWith('--') || COLOR_PROP.test(m[1])) && COLOR.test(value)) {
          report(at, 'error', 'raw-color', 'Use a --ygg-* colour token (text, surface, panel, tint) so it survives a theme change.');
        }
        if (RAMP.test(m[2])) report(at, 'warning', 'ramp-step', 'A ramp step is the same in light and dark, so it can vanish on one of them. Use a text, surface, tint or fill token.');
        if (m[1] === 'font-weight' && /^\d+$/.test(m[2].trim())) report(at, 'error', 'raw-size', 'Use a --ygg-font-weight-* token instead of a number.');
      });
      each(/(?<![\w-])(margin|padding|gap|row-gap|column-gap|font-size|border-radius)[\w-]*\s*:\s*([^;}]+)/g, text, (m) => {
        if (!LENGTH.test(m[2].replace(/var\([^)]*\)/g, ''))) return;
        const family = m[1] === 'font-size' ? 'font-size' : m[1] === 'border-radius' ? 'border-radius' : 'spacing';
        report(m.index, 'error', 'raw-size', `Use a --ygg-${family}-* token instead of a literal length.`);
      });
      each(/(?<![\w-])(text-overflow|-webkit-line-clamp)\s*:/g, text, (m) => report(m.index, 'warning', 'use-lines', 'Use <Text lines={n}> instead of truncating by hand.'));
    }
    if (css) continue;

    const code = text;
    const markup = blank(source, { templates: true });
    if (/\.[jt]sx$/.test(file)) {
      const ours = imported(code);
      const components = [...ours].filter(([, name]) => api.props[name]);
      for (const { name: local, index, attrs } of components.length ? tags(markup, components.map(([as]) => as).join('|')) : []) {
        const name = ours.get(local);
        const { own: takes, dom } = api.props[name];
        const native = api.domProps[dom].split(' ');
        const { names: given, spread } = attributes(attrs);
        for (const prop of given) {
          if (prop.includes('-') || prop === 'key' || prop === 'ref' || takes.includes(prop) || native.includes(prop)) continue;
          const close = takes.map((p) => [distance(prop.toLowerCase(), p.toLowerCase()), p]).sort((a, b) => a[0] - b[0])[0];
          const hint = close && close[0] <= 2 ? `Did you mean ${close[1]}?` : `It takes ${takes.slice(0, 8).join(', ')}${takes.length > 8 ? '…' : ''}.`;
          report(index, 'error', 'unknown-prop', `<${local}> has no \`${prop}\` prop. ${hint} See \`ygg-ui docs ${name}\`.`);
        }
        // Passes the type checker, and shows nothing: on these `title` is only the browser's tooltip.
        if (given.includes('title') && !takes.includes('title') && (takes.includes('children') || native.includes('children')) && !given.includes('children') && !spread && /\/\s*$/.test(attrs)) {
          report(index, 'error', 'unknown-prop', `<${local} title> is only a hover tooltip, and this one is empty. Put the text between the tags.`);
        }
      }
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
      for (const { index, attrs } of tags(code, 'a')) {
        const href = attrs.match(/href=\{\s*(['"`]?)([^}]*)/);
        // `{...rest}` is an adapter: the component LinkProvider renders.
        if (!href || /\b(target|download)\b|\{\s*\.\.\./.test(attrs)) continue;
        if (href[1] && href[2].startsWith('/')) report(index, 'error', 'hand-built', '<a> to an app route: use Link or Button href, so the router handles it.');
        else if (!href[1]) report(index, 'warning', 'hand-built', '<a href={…}>: use Link. It goes through the router for a route and stays a plain link for the rest.');
      }
      for (const { name, index, attrs } of tags(markup, 'div|span|li|p|section|article|td|img|svg|label')) {
        const role = attrs.match(/\brole=["'](\w+)["']/)?.[1];
        // A panel driven by `usePopover` already has that handling.
        if (ROLES[role] && !/\{\s*\.\.\.\w*panelProps/i.test(attrs)) report(index, 'error', 'hand-built', `role="${role}": use ${ROLES[role]}, which has the keyboard and focus handling.`);
        // Stopping a click from bubbling isn't handling one.
        else if (/\bonClick=/.test(attrs) && !/\bonClick=\{\s*\(?\w+\)?\s*=>\s*\w+\.stopPropagation\(\)\s*\}/.test(attrs) && !/aria-hidden|role=["'](presentation|none)/.test(attrs)) {
          report(index, 'error', 'hand-built', `<${name} onClick> can't be reached from the keyboard: use Button, Row onClick or Card interactive.`);
        }
      }
      each(/className=(?:\{\s*)?["'`]([^"'`]*)["'`]/g, code, (m) => {
        const utilities = m[1].split(/\s+/).filter((c) => UTILITY.test(c));
        if (utilities.length > 1) report(m.index, 'warning', 'utility-classes', `"${utilities.slice(0, 3).join(' ')}" look like Tailwind classes, which ygg-ui doesn't include. Use Stack, Grid, Card or Text props.`);
      });
      each(/<h[1-6](?=[\s/>])/g, markup, (m) => report(m.index, 'warning', 'hand-built', 'Use <Heading level={n}>.'));
      each(/style=\{\{[^}]*display:\s*['"](flex|grid)['"]/g, markup, (m) => report(m.index, 'warning', 'hand-built', 'Inline layout: use Stack, Row or Grid.'));
    }
    each(/\bwindow\.(confirm|alert|prompt)\s*\(|(?<![\w.$])(alert|prompt)\s*\(/g, markup, (m) => {
      const kind = m[1] ?? m[2];
      const use = kind === 'confirm' ? 'AlertDialog or useConfirm' : kind === 'alert' ? 'useToast or AlertDialog' : 'Dialog with an Input';
      report(m.index, 'error', 'browser-dialog', `window.${kind}: use ${use}.`);
    });
    // Only styles: colours held as data (a swatch list, a theme preset) are legitimate.
    const seen = new Set();
    for (const [from, to] of styleObjects(code)) {
      if (seen.has(from)) continue;
      seen.add(from);
      each(/(?<![\w$.-])['"]?([A-Za-z-]+)['"]?\s*:\s*('[^']*'|"[^"]*"|-?\d*\.?\d+)/g, code.slice(from, to), (m) => {
        const value = m[2].replace(/var\([^()]*\)/g, ' ');
        const at = from + m.index;
        if (COLOR_PROP.test(m[1]) && COLOR.test(value)) report(at, 'error', 'raw-color', 'Use cssVar() or a var(--ygg-*) token instead of a literal colour.');
        else if (RAMP.test(m[2])) report(at, 'warning', 'ramp-step', 'A ramp step is the same in light and dark, so it can vanish on one of them. Use a text, surface, tint or fill token.');
        else if (SIZE_PROP.test(m[1]) && (/^-?\d*\.?\d+$/.test(value) ? Number(value) !== 0 : LENGTH.test(value.slice(1)))) {
          const family = m[1] === 'fontSize' ? 'font-size' : m[1] === 'borderRadius' ? 'border-radius' : 'spacing';
          report(at, 'warning', 'raw-size', `${m[1]}: use a component prop (gap, padding, size) or var(--ygg-${family}-*) instead of a literal length.`);
        }
      });
    }
    each(OTHER_LIBRARIES, markup, (m) => report(m.index, 'error', 'other-library', 'Another component library: ygg-ui covers this. See `ygg-ui search`.'));
  }

  found.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line);
  return { found, scanned: scanned.length };
}
