// `ygg-ui adopt`: how much of an app is on ygg-ui, and what else could be. `check` finds mistakes; this
// finds the `<span className={styles.title}>` that is really a `Text`. It follows each class into its
// stylesheet, works out what the rule is for, and names the component that already does that.
// It suggests, so it never fails a build. `ygg-allow` on a line (or the line above) says "ours on purpose";
// `ygg-allow-file` anywhere in a file says it for the whole file (a drawing, a game board).
import { existsSync, readFileSync } from 'node:fs';
import { dirname, relative, resolve } from 'node:path';
import { attributes, balanced, blank, files, imported, tags } from './check.mjs';

const RAW = 'a|article|aside|b|button|code|dd|details|dialog|div|dl|dt|em|fieldset|figcaption|figure|footer|h[1-6]|header|hr|img|input|kbd|label|li|main|nav|ol|p|pre|progress|section|select|small|span|strong|table|textarea|ul';

/** One element, one component: whatever it is styled like. */
const ELEMENTS = {
  button: 'Button', select: 'Select', textarea: 'Textarea', dialog: 'Dialog', table: 'Table or SimpleTable', progress: 'Progress',
  details: 'Details', fieldset: 'Fieldset', img: 'Image', hr: 'Divider', kbd: 'Kbd', pre: 'Code block', dl: 'DescriptionList',
};

/** `.name { … }` rules as class → declarations. Only a bare `.name`: states and descendants say little about what it is. */
function classes(css) {
  const found = new Map();
  const stack = [];
  let from = 0;
  const declare = (text) => {
    const rule = stack.at(-1);
    if (!rule) return;
    for (const m of text.matchAll(/([\w-]+)\s*:\s*([^;]+)/g)) {
      for (const name of rule) {
        if (!found.has(name)) found.set(name, new Map());
        if (!found.get(name).has(m[1])) found.get(name).set(m[1], m[2].trim());
      }
    }
  };
  for (let i = 0; i < css.length; i++) {
    const c = css[i];
    if (c === '{') {
      const head = css.slice(from, i);
      const cut = head.lastIndexOf(';') + 1;
      declare(head.slice(0, cut));
      const selector = head.slice(cut).trim();
      // An at-rule keeps the rule it is nested in, if any.
      stack.push(selector.startsWith('@') ? stack.at(-1) : selector.split(',').map((s) => s.trim().match(/^\.([\w-]+)$/)?.[1]).filter(Boolean));
      from = i + 1;
    } else if (c === '}') {
      declare(css.slice(from, i));
      stack.pop();
      from = i + 1;
    }
  }
  return found;
}

const LAYOUT = /^(display|flex(-\w+)*|grid(-\w+)*|gap|row-gap|column-gap|align-\w+|justify-\w+|place-\w+|padding(-\w+)*|margin(-\w+)*|(min-|max-)?(width|height|inline-size|block-size)|list-style(-\w+)?|box-sizing|text-align|order)$/;
const TYPE = /^(font(-\w+)*|line-height|letter-spacing|text-transform|text-overflow|-webkit-line-clamp|-webkit-box-orient|text-wrap(-\w+)?)$/;
const ART = /gradient\(|url\(/;

/** What these declarations amount to, as `[component, why]`. Undefined when the styling is the app's own. */
function match(tag, d) {
  const get = (name) => d.get(name) ?? '';
  const names = [...d.keys()];
  const background = get('background') || get('background-color');
  // Placed by hand, drawn or animated: a design of its own.
  if (/absolute|fixed/.test(get('position')) || ART.test(background) || names.some((n) => /^(clip-path|mask|animation|-webkit-background-clip)/.test(n))) return;

  const inline = /^(span|b|strong|em|small|label)$/.test(tag);
  const painted = background && !/^(none|transparent|inherit)$/.test(background);
  const outlined = get('border') && !/^(0|none)/.test(get('border'));
  const round = /50%|pill|9{2,}/.test(get('border-radius'));
  if (painted || outlined) {
    if (round && get('width') && get('width') === get('height')) return ['Badge or Avatar', 'a round chip'];
    if (round || (inline && d.has('border-radius'))) return ['Badge or Tag', 'a small filled label'];
    if (d.has('border-radius') || d.has('box-shadow')) {
      if (tag === 'li' || tag === 'a') return ['Row card, or Card', 'a bordered list item'];
      return ['Card', 'a bordered or filled box'];
    }
  }
  if (/^h[1-6]$/.test(tag)) return ['Heading', 'a heading'];
  if (/^(ul|ol)$/.test(tag) && /none/.test(get('list-style') + get('list-style-type'))) return ['RowList, or Stack as="ul"', 'a list without bullets'];

  const layout = names.length > 0 && names.every((n) => LAYOUT.test(n) || n === 'color');
  const columns = get('grid-template-columns');
  if (/grid/.test(get('display')) && (layout || /^border(-bottom|-top|-block\S*)?$/.test(names.find((n) => !LAYOUT.test(n)) ?? ''))) {
    if (/^(auto|[\d.]+(rem|px)) (minmax\(0, *)?1fr\)?( auto)?$|^(minmax\(0, *)?1fr\)? auto$/.test(columns)) return ['Row', 'start, body, end'];
    if (columns) return ['Grid', 'columns'];
    return ['Stack', 'stacked with a gap'];
  }
  // Centred text inside a flex label is still text.
  if (names.some((n) => TYPE.test(n))) {
    const size = get('font-size');
    const big = /(2?-?x-large|[2-9]x-large)/.test(size) || parseFloat(size) >= 1.5;
    if (names.some((n) => /^(text-overflow|-webkit-line-clamp)$/.test(n))) return ['Text lines', 'cut off with an ellipsis'];
    if (/tabular/.test(get('font-variant-numeric'))) return ['Text numeric', 'figures that line up'];
    return big ? ['Heading or Text', 'large type'] : ['Text', 'styled text'];
  }
  if (names.length && names.every((n) => /^(color|text-align|margin(-\w+)*|opacity|white-space|overflow-wrap|text-decoration)$/.test(n)) && d.has('color')) return ['Text tone', 'coloured text'];
  if (layout && /flex/.test(get('display'))) return ['Stack', 'a flex row or column'];
  if (layout && d.has('max-width') && /auto/.test(get('margin') + get('margin-inline'))) return ['Container', 'a centred column'];
  if (names.length <= 3 && /^(auto|scroll)/.test(get('overflow') + get('overflow-y') + get('overflow-x')) && (d.has('max-height') || d.has('height'))) return ['ScrollArea', 'a scrolling box'];
}

const kebab = (name) => name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

/** `components`: the names ygg-ui exports. */
export function adopt(paths, components) {
  const scanned = paths.flatMap(files);
  const sheets = new Map(scanned.filter((f) => f.endsWith('.css')).map((f) => [resolve(f), classes(blank(readFileSync(f, 'utf8'), { css: true }))]));
  const global = new Map([...sheets].filter(([f]) => !f.endsWith('.module.css')).flatMap(([, rules]) => [...rules]));
  const could = [];
  const own = [];
  const used = new Map();

  for (const file of scanned.filter((f) => /\.[jt]sx$/.test(f))) {
    const source = readFileSync(file, 'utf8');
    const raw = source.split('\n');
    const code = blank(source);
    // Same positions as `code`, without the JSX that is only text (a snippet to show).
    const markup = blank(source, { templates: true });
    const wholeFile = source.includes('ygg-allow-file');
    const ours = imported(code);
    const note = (index, what, suggestion) => {
      const line = code.slice(0, index).split('\n').length;
      const allowed = wholeFile || raw[line - 1]?.includes('ygg-allow') || raw[line - 2]?.includes('ygg-allow');
      const entry = { file: relative(process.cwd(), file), line, what };
      if (allowed || !suggestion) own.push(entry);
      else could.push({ ...entry, use: suggestion[0], why: suggestion[1] });
    };

    const mine = [...ours].filter(([, name]) => /^[A-Z]/.test(name) && !name.endsWith('Provider')).map(([as]) => as);
    for (const { name } of mine.length ? tags(markup, mine.join('|')) : []) used.set(ours.get(name), (used.get(ours.get(name)) ?? 0) + 1);

    const modules = new Map();
    for (const m of code.matchAll(/import\s+(\w+)\s+from\s*['"](\.[^'"]+\.module\.css)['"]/g)) {
      const path = resolve(dirname(file), m[2]);
      // Checking one file still needs the stylesheet beside it.
      if (!sheets.has(path) && existsSync(path)) sheets.set(path, classes(blank(readFileSync(path, 'utf8'), { css: true })));
      modules.set(m[1], sheets.get(path) ?? new Map());
    }

    // The router's own link, styled by hand.
    const routed = code.match(/import\s*\{([^}]*)\}\s*from\s*['"](?:react-router(?:-dom)?|wouter|@tanstack\/react-router)['"]/)?.[1] ?? '';
    const links = routed.split(',').map((p) => p.trim()).filter((p) => /^(Nav)?Link(\s+as\s+\w+)?$/.test(p)).map((p) => p.split(/\s+/).at(-1));

    for (const { name: tag, index, attrs: blanked } of tags(markup, [RAW, ...links].join('|'))) {
      const attrs = code.slice(index + 1 + tag.length, index + 1 + tag.length + blanked.length);
      if (tag === 'input' && /type=["']hidden/.test(attrs)) continue;
      const declared = new Map();
      const at = attrs.search(/\bclassName=/);
      const value = at === -1 ? '' : attrs[at + 10] === '{' ? attrs.slice(at + 10, balanced(attrs, at + 10)) : attrs.slice(at + 10).match(/^(["']).*?\1/)?.[0] ?? '';
      const add = (rules, name) => rules?.get(name)?.forEach((v, k) => declared.has(k) || declared.set(k, v));
      for (const m of value.matchAll(/(\w+)(?:\.(\w+)|\[['"]([\w-]+)['"]\])/g)) add(modules.get(m[1]), m[2] ?? m[3]);
      for (const m of value.matchAll(/["'`]([^"'`]*)["'`]/g)) for (const name of m[1].split(/\s+/)) add(global, name);
      const style = attrs.match(/\bstyle=\{(?=\{)/);
      if (style) {
        const from = style.index + style[0].length;
        for (const m of attrs.slice(from, balanced(attrs, from)).matchAll(/([A-Za-z]+)\s*:\s*(?:'([^']*)'|"([^"]*)"|([\d.]+))/g)) declared.set(kebab(m[1]), m[2] ?? m[3] ?? m[4]);
      }

      const what = `<${tag}>`;
      if (links.includes(tag)) {
        const styled = match('a', declared);
        note(index, what, styled?.[0].includes('Card') ? ['Row href, or Card href', 'a whole item that links'] : ['Link', 'the router’s link, used directly']);
      } else if (ELEMENTS[tag]) note(index, what, [ELEMENTS[tag], 'built by hand']);
      else if (tag === 'input') note(index, what, ['Input, or the one for its type', 'built by hand']);
      else if (tag === 'a') {
        if (!attributes(attrs).spread) note(index, what, ['Link', 'built by hand']);
      } else if (declared.size) note(index, what, match(tag, declared));
      else if (/^h[1-6]$/.test(tag)) note(index, what, ['Heading', 'a heading']);
      else if (tag === 'p' && !/\bProse\b/.test(code)) note(index, what, ['Text, or Prose around an article', 'a plain paragraph']);
      // Anything else unstyled is only structure.
    }

    for (const m of code.matchAll(/(?:^|\n)(?:export\s+)?(?:function|const)\s+([A-Z]\w+)\s*[(=:<]/g)) {
      if (!components.includes(m[1]) || [...ours.values()].includes(m[1])) continue;
      note(m.index + m[0].search(/\S/), `your own ${m[1]}`, [m[1], 'ygg-ui has one by this name']);
    }
  }
  return { could, own, used };
}
