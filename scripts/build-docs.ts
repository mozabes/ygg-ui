#!/usr/bin/env tsx
/**
 * One reference file per export (`dist/docs/<Name>.md`): what it is, its props with types, defaults
 * and descriptions, the types those props mention, and an example. Everything is read from the
 * source, so it cannot drift: props through the TypeScript checker, examples from `examples/` and
 * the showcase gallery, both of which `yarn typecheck` compiles.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { basename, join, relative, resolve } from 'node:path';
import * as ast from 'typescript/ast';
import { API, isNumberLiteralType, isStringLiteralType, isUnionType, JsxEmit, ModuleKind, ModuleResolutionKind, ScriptKind, ScriptTarget, SymbolFlags, TypeFormatFlags, flattenDiagnosticMessage, type Symbol as TsSymbol } from 'typescript/sync';
import { componentTokens } from './component-tokens';

const ROOT = resolve(import.meta.dirname, '..');
const SRC = join(ROOT, 'src');
const OUT = join(ROOT, 'dist/docs');
const EXAMPLES = join(ROOT, 'examples');
const GALLERY = join(ROOT, 'site/src/gallery');

// The compiler runs as a process of its own, closed at the end.
const api = new API({ cwd: ROOT });
const options = {
  jsx: JsxEmit.ReactJSX,
  module: ModuleKind.ESNext,
  moduleResolution: ModuleResolutionKind.Bundler,
  target: ScriptTarget.ES2022,
  strict: true,
  skipLibCheck: true,
};
const program = api.createProgram([join(SRC, 'ygg.ts'), join(SRC, 'css-modules.d.ts')], options);
const { checker } = program.getProject();
const entry = checker.getSymbolAtLocation(program.getSourceFile(join(SRC, 'ygg.ts'))!)!;

const resolveAlias = (s: TsSymbol) => (s.flags & SymbolFlags.Alias ? checker.getAliasedSymbol(s) : s);
/** The syntax a symbol was declared with; the symbol itself holds only a handle to it. */
const declarationOf = (s: TsSymbol | undefined) => s?.declarations[0]?.resolve();
const exported = checker.getExportsOfModule(entry).map(resolveAlias).sort((a, b) => {
  const [x, y] = [declarationOf(a)!, declarationOf(b)!];
  return x.getSourceFile().fileName.localeCompare(y.getSourceFile().fileName) || x.pos - y.pos;
});
const exportedByName = new Map(exported.map((s) => [s.name, s]));
const ours = (node: ast.Node) => node.getSourceFile().fileName.startsWith(SRC);
const oneLine = (s: string) => s.replace(/\s+/g, ' ').trim();
const docOf = (s: TsSymbol) => oneLine(s.getDocumentationComment(checker));
const moduleOf = (s: TsSymbol) => relative(join(SRC, 'components'), declarationOf(s)!.getSourceFile().fileName).split('/')[0];

/** The index's one-liner for a name, for exports without a doc comment. */
const indexLines = readFileSync(join(ROOT, 'COMPONENTS.md'), 'utf8').split('\n').filter((l) => l.startsWith('- '));
const indexLine = (name: string) => {
  const line = indexLines.find((l) => new RegExp(`(^|[ ,*])${name}\\b`).test(l.split(' — ')[0]));
  return line ? line.slice(2).replace(/\*\*/g, '') : '';
};

/** Defaults written in the destructuring: `function X({ size = 'medium' }: XProps)`. */
function defaultsOf(fn: ast.FunctionDeclaration): Map<string, string> {
  const out = new Map<string, string>();
  const first = fn.parameters[0]?.name;
  if (first && ast.isObjectBindingPattern(first)) {
    for (const el of first.elements) {
      if (el.initializer) out.set((el.propertyName ?? el.name).getText(), oneLine(el.initializer.getText()));
    }
  }
  return out;
}

/** Every type alias in the library by name, exported from the package or not. */
const aliases = new Map(
  program
    .getSourceFileNames()
    .filter((f) => f.startsWith(SRC))
    .flatMap((f) => [...program.getSourceFile(f)!.statements])
    .filter(ast.isTypeAliasDeclaration)
    .map((a) => [a.name.text, a]),
);

/** A written type followed by the declarations of the types it names, and theirs. */
function spelledOut(text: string, seen = new Set<string>()): string {
  const names = [...text.matchAll(/\b[A-Z]\w+\b/g)].map(([name]) => name).filter((name) => !seen.has(name) && aliases.has(name));
  for (const name of names) seen.add(name);
  return [text, ...names.map((name) => spelledOut(aliases.get(name)!.getText(), seen))].join('\n');
}

/** The type as written, with a local string union spelled out so nobody has to chase its name. */
function typeText(declaration: ast.Declaration | undefined, symbol: TsSymbol, at: ast.Node): string {
  const written = declaration && (ast.isPropertySignatureDeclaration(declaration) || ast.isPropertyDeclaration(declaration)) ? declaration.type : undefined;
  const type = checker.getNonNullableType(checker.getTypeOfSymbolAtLocation(symbol, at));
  const parts = isUnionType(type) ? type.getTypes() : [];
  if (parts.length && parts.length <= 20 && parts.every((t) => isStringLiteralType(t) || isNumberLiteralType(t))) {
    // The checker sorts a union by name. Sizes and the like read better in the order they were written.
    const source = written ? spelledOut(written.getText()) : '';
    const place = (text: string) => (source.indexOf(text) + 1 || Infinity);
    return parts
      .map((t) => checker.typeToString(t))
      .sort((a, b) => place(a.replaceAll('"', "'")) - place(b.replaceAll('"', "'")) || 0)
      .join(' | ');
  }
  return oneLine(written ? written.getText() : checker.typeToString(type, at, TypeFormatFlags.NoTruncation));
}

/** Exported types named in a signature, so their shape can be printed alongside. */
function mentioned(text: string, seen = new Set<string>()): string[] {
  for (const [name] of text.matchAll(/\b[A-Z]\w+\b/g)) {
    const symbol = exportedByName.get(name);
    const decl = declarationOf(symbol);
    if (!decl || seen.has(name) || !(ast.isInterfaceDeclaration(decl) || ast.isTypeAliasDeclaration(decl)) || name.endsWith('Props')) continue;
    // Plain unions are already spelled out in the prop table.
    if (ast.isTypeAliasDeclaration(decl) && ast.isUnionTypeNode(decl.type) && decl.type.types.every(ast.isLiteralTypeNode)) continue;
    seen.add(name);
    mentioned(decl.getText(), seen);
  }
  return [...seen];
}

interface Props {
  table: string;
  native?: string;
  types: string;
  /** Every prop the types allow: ours, and the ones that come from the DOM. */
  own: string[];
  dom: string[];
}

function propsOf(symbol: TsSymbol): Props | undefined {
  const decl = symbol.valueDeclaration?.resolve();
  if (!decl) return;
  const signature = checker.getTypeOfSymbolAtLocation(symbol, decl).getCallSignatures()[0];
  const param = signature?.getParameters()[0];
  if (!param) return;
  const paramType = checker.getTypeOfSymbolAtLocation(param, decl);
  const fn = ast.isFunctionDeclaration(decl) ? decl : undefined;
  const defaults = fn ? defaultsOf(fn) : new Map<string, string>();

  const members = (isUnionType(paramType) ? paramType.getTypes() : [paramType]).flatMap((t) => checker.getPropertiesOfType(t));
  const own = new Map<string, TsSymbol>();
  const oursOf = (p: TsSymbol) => p.declarations.map((d) => d.resolve()).find((d) => d && ours(d));
  for (const p of members) if (!own.has(p.name) && oursOf(p)) own.set(p.name, p);

  const rows = [...own.values()].map((p) => {
    const d = oursOf(p)!;
    const optional = !!(p.flags & SymbolFlags.Optional);
    return { name: p.name, optional, type: typeText(d, p, decl), def: defaults.get(p.name), doc: docOf(p) };
  });
  rows.sort((a, b) => Number(a.optional) - Number(b.optional));
  const table = rows
    .map((r) => `- \`${r.name}${r.optional ? '?' : ''}: ${r.type}\`${r.def ? ` (default \`${r.def}\`)` : ''}${r.doc ? ` — ${r.doc}` : ''}`)
    .join('\n');

  // `PropsOf<'button', …>` in the props type, directly or one alias away.
  const written = fn?.parameters[0]?.type?.getText() ?? '';
  const aliasName = written.match(/^(\w+)/)?.[1];
  const aliasDecl = aliasName ? declarationOf(exportedByName.get(aliasName)) : undefined;
  const native = `${written} ${aliasDecl?.getText() ?? ''}`.match(/PropsOf<\s*'(\w+)'/)?.[1];

  const types = mentioned(rows.map((r) => r.type).join(' '))
    .map((n) => declarationOf(exportedByName.get(n))!.getText().replace(/^export /, ''))
    .join('\n\n');
  const all = new Set(members.map((p) => p.name).filter((n) => !n.startsWith('aria-')));
  return { table, native, types, own: [...own.keys()], dom: [...all].filter((n) => !own.has(n)).sort() };
}

// ---- examples ------------------------------------------------------------

const handWritten = new Map(
  readdirSync(EXAMPLES)
    .filter((f) => f.endsWith('.tsx'))
    .map((f) => [basename(f, '.tsx'), readFileSync(join(EXAMPLES, f), 'utf8').trim()]),
);

const LIBRARY = new Set(exported.map((s) => s.name));
const REACT = ['useState', 'useEffect', 'useMemo', 'useRef', 'useCallback'];
/** Classes that only mean something to the showcase site's stylesheet. */
const SITE_CLASSES = / className="(box|dropZone|shell|icons|miniHero)"/g;

interface Demo {
  name: string;
  code: string;
}

const parseText = (file: string, text: string) => api.createSourceFile(file, text, { scriptKind: ScriptKind.TSX }).sourceFile;

function galleryDemos(): Demo[] {
  const parse = (file: string) => parseText(file, readFileSync(file, 'utf8'));
  const locals = (source: ast.SourceFile) => {
    const out = new Map<string, string>();
    for (const statement of source.statements) {
      if (ast.isFunctionDeclaration(statement) && statement.name) out.set(statement.name.text, statement.getText().replace(/^export /, ''));
      if (ast.isVariableStatement(statement)) {
        for (const d of statement.declarationList.declarations) {
          if (ast.isIdentifier(d.name)) out.set(d.name.text, statement.getText().replace(/^export /, ''));
        }
      }
    }
    return out;
  };
  /** Names a piece of code refers to, ignoring strings, property names and attribute names. */
  const references = (node: ast.Node, out = new Set<string>()) => {
    if (ast.isIdentifier(node)) {
      const p = node.parent;
      const isName = (ast.isPropertyAccessExpression(p) && p.name === node) || ((ast.isPropertyAssignment(p) || ast.isJsxAttribute(p) || ast.isPropertySignatureDeclaration(p)) && p.name === node);
      if (!isName) out.add(node.text);
    }
    node.forEachChild((child) => void references(child, out));
    return out;
  };
  const shared = locals(parse(join(GALLERY, 'shared.ts')));
  const demos: Demo[] = [];
  for (const file of readdirSync(GALLERY).filter((f) => f.endsWith('.tsx'))) {
    const source = parse(join(GALLERY, file));
    const helpers = new Map([...shared, ...locals(source)]);
    const collect = (word: string, needed: string[]) => {
      const helper = helpers.get(word);
      // The demo arrays themselves are not helpers.
      if (!helper || needed.includes(helper) || /: Demo\[\]/.test(helper)) return;
      needed.push(helper);
      const parsed = parseText('helper.tsx', helper);
      for (const other of references(parsed)) if (other !== word) collect(other, needed);
    };
    const visit = (node: ast.Node) => {
      if (ast.isObjectLiteralExpression(node)) {
        const prop = (key: string) => node.properties.find((p): p is ast.PropertyAssignment => ast.isPropertyAssignment(p) && p.name.getText() === key);
        const id = prop('id');
        const name = prop('name');
        const render = prop('render');
        // A tile that only describes a component is no example of it, or of the Text it is written in.
        const note = render && render.initializer.getText().startsWith('() => <Text tone="muted">');
        if (id && name && render && !note && ast.isArrowFunction(render.initializer)) {
          const body = render.initializer.body.getText().replace(SITE_CLASSES, '');
          const needed: string[] = [];
          for (const word of references(render.initializer.body)) collect(word, needed);
          const all = [...needed, body].join('\n');
          const jsx = new Set([...all.matchAll(/<([A-Z]\w*)/g), ...all.matchAll(/\b(use[A-Z]\w*)[(<]/g)].map((m) => m[1]));
          const lib = [...jsx].filter((n) => LIBRARY.has(n) && !helpers.has(n)).sort();
          const react: string[] = REACT.filter((n) => jsx.has(n));
          if (/\bReactNode\b/.test(all)) react.push('type ReactNode');
          const imports = [
            react.length ? `import { ${react.join(', ')} } from 'react';` : '',
            lib.length ? `import { ${lib.join(', ')} } from '@mozabes/ygg-ui';` : '',
          ].filter(Boolean);
          const example = `export function Example() {\n  return (\n    ${body.replace(/^\(\s*|\s*\)$/g, '')}\n  );\n}`;
          demos.push({
            name: (name.initializer as ast.StringLiteral).text,
            code: [imports.join('\n'), ...needed.reverse(), example].filter(Boolean).join('\n\n'),
          });
        }
      }
      node.forEachChild(visit);
    };
    visit(source);
  }
  return demos;
}

const demos = galleryDemos();
const uses = (code: string, name: string) => new RegExp(name.startsWith('use') ? `\\b${name}\\(` : `<${name}\\b`).test(code);
const exampleFor = (name: string) =>
  handWritten.get(name) ??
  demos.find((d) => d.name === name && uses(d.code, name))?.code ??
  [...handWritten.values()].find((c) => uses(c, name)) ??
  demos.filter((d) => uses(d.code, name)).sort((a, b) => a.code.length - b.code.length)[0]?.code;

/** An example an agent copies has to compile, so compile every one. */
function compileExamples(examples: Map<string, string>) {
  const dir = join(ROOT, 'node_modules/.cache/ygg-docs');
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const files = [...examples].map(([name, code]) => {
    const file = join(dir, `${name}.tsx`);
    writeFileSync(file, code);
    return file;
  });
  const check = api.createProgram([...files, join(SRC, 'css-modules.d.ts')], {
    ...options,
    noEmit: true,
    paths: { '@mozabes/ygg-ui': [join(SRC, 'ygg.ts')] },
  });
  const errors = [...check.getSyntacticDiagnostics(files), ...check.getSemanticDiagnostics(files)];
  if (errors.length) {
    for (const d of errors) console.error(`${basename(d.fileName ?? '')}: ${flattenDiagnosticMessage(d, ' ')}`);
    throw new Error(`${errors.length} errors in the documentation examples`);
  }
  rmSync(dir, { recursive: true, force: true });
}

// ---- write ---------------------------------------------------------------

rmSync(OUT, { recursive: true, force: true });
mkdirSync(join(OUT, 'recipes'), { recursive: true });

const isIcon = (s: TsSymbol) => s.name.endsWith('Icon') && s.name !== 'Icon';
const values = exported.filter((s) => s.flags & (SymbolFlags.Function | SymbolFlags.Variable) && /^([A-Z][a-z]|use[A-Z]|[a-z]+[A-Z])/.test(s.name));
const icons = values.filter(isIcon).map((s) => s.name);
const documented: string[] = [];
const files: Record<string, string> = {};
const summaries: Record<string, string> = {};
const props: Record<string, { own: string[]; dom: number }> = {};
/** Most components share one of a few lists of DOM props, so each list is stored once. */
const domProps: string[] = [];
const taken = new Set<string>();
const printed = new Map<string, string>();

for (const symbol of values.filter((s) => !isIcon(s)).sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()) || (a.name < b.name ? -1 : 1))) {
  const component = /^[A-Z]/.test(symbol.name);
  summaries[symbol.name] = docOf(symbol) || indexLine(symbol.name);
  const parts = [`# ${symbol.name}`, summaries[symbol.name]];
  parts.push(`\`import { ${symbol.name} } from '@mozabes/ygg-ui';\``);

  if (component) {
    const found = propsOf(symbol);
    if (found) {
      const list = found.dom.join(' ');
      if (!domProps.includes(list)) domProps.push(list);
      props[symbol.name] = { own: found.own, dom: domProps.indexOf(list) };
    }
    if (found?.table) parts.push(`## Props\n\n${found.table}`);
    if (found?.native) parts.push(`Also takes every native \`<${found.native}>\` prop, including \`ref\`, \`className\` and \`style\`.`);
    if (found?.types) parts.push(`## Types\n\n\`\`\`ts\n${found.types}\n\`\`\``);
  } else {
    const decl = symbol.valueDeclaration!.resolve()!;
    const signature = checker.getTypeOfSymbolAtLocation(symbol, decl).getCallSignatures()[0];
    if (signature) {
      const text = checker.signatureToString(signature, decl, TypeFormatFlags.NoTruncation);
      parts.push(`## Signature\n\n\`\`\`ts\n${symbol.name}${text}\n\`\`\``);
    }
  }
  if (symbol.name === 'Icon') parts.push(`## Named icons\n\n${icons.sort().join(', ')}`);

  // `FormatDate` and `formatDate` are one file on a case-insensitive disk.
  files[symbol.name] = taken.has(symbol.name.toLowerCase()) ? `${symbol.name}.fn.md` : `${symbol.name}.md`;
  taken.add(symbol.name.toLowerCase());
  const stem = files[symbol.name].replace(/\.md$/, '');
  const example = handWritten.get(stem) ?? (stem.endsWith('.fn') ? undefined : exampleFor(symbol.name));
  if (example) printed.set(stem, example);
  if (example) parts.push(`## Example\n\n\`\`\`tsx\n${example}\n\`\`\``);

  const module = moduleOf(symbol);
  const siblings = values.filter((s) => s !== symbol && !isIcon(s) && moduleOf(s) === module).map((s) => s.name);
  if (siblings.length) parts.push(`See also: ${siblings.join(', ')}`);

  writeFileSync(join(OUT, files[symbol.name]), `${parts.filter(Boolean).join('\n\n')}\n`);
  documented.push(symbol.name);
}

writeFileSync(join(OUT, 'props.json'), `${JSON.stringify({ props, domProps })}\n`);

const recipes = join(EXAMPLES, 'recipes');
if (existsSync(recipes)) {
  for (const file of readdirSync(recipes).filter((f) => f.endsWith('.tsx'))) {
    writeFileSync(join(OUT, 'recipes', file), readFileSync(join(recipes, file), 'utf8'));
  }
}

if (existsSync(recipes)) {
  for (const file of readdirSync(recipes).filter((f) => f.endsWith('.tsx'))) printed.set(`recipe-${basename(file, '.tsx')}`, readFileSync(join(recipes, file), 'utf8'));
}
compileExamples(printed);
// What `ygg-ui tokens` and `ygg-ui check` know: each token's value per theme, what a component token
// falls back to, and the names components keep to themselves.
const declared = (file: string) => {
  const css = readFileSync(join(SRC, 'styles', file), 'utf8');
  // The first block is the theme itself; later ones re-declare parts of it for subtrees.
  return new Map([...css.slice(0, css.indexOf('}')).matchAll(/--ygg-([a-z0-9-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
};
const [scale, darkTheme, lightTheme] = ['tokens.css', 'themes/dark.css', 'themes/light.css'].map(declared);
const themeNames = new Set([...scale.keys(), ...darkTheme.keys(), ...lightTheme.keys()]);
const { optional, internal } = componentTokens(themeNames);
const tokens = {
  theme: Object.fromEntries([...themeNames].map((n) => [n, scale.has(n) ? [scale.get(n)] : [darkTheme.get(n), lightTheme.get(n)]])),
  component: Object.fromEntries(optional),
  internal: [...internal].sort(),
};
writeFileSync(join(OUT, 'tokens.json'), `${JSON.stringify(tokens)}\n`);
writeFileSync(join(OUT, 'index.json'), `${JSON.stringify({ exports: documented, files, summaries, icons })}\n`);
console.log(`docs: ${documented.length} references, ${icons.length} icons, ${[...printed.keys()].filter((k) => !k.startsWith('recipe-')).length} with a compiled example`);
api.close();
