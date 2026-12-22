// Per-component stylesheets: dist/css/base.css (layer order, tokens, themes) and
// dist/css/<component>.css (that component's CSS modules plus everything it imports).
// Source: the preserved-modules build in dist-modules/ (vite.modules.config.ts).
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const mods = path.join(root, 'dist-modules');
const out = path.join(root, 'dist/css');

const rel = (file: string) => path.relative(mods, file);
const importsOf = (file: string): string[] => {
  const src = fs.readFileSync(file, 'utf8');
  const found: string[] = [];
  for (const m of src.matchAll(/(?:from|import)\s*["'](\.[^"']+)["']/g)) {
    const target = path.resolve(path.dirname(file), m[1]);
    if (fs.existsSync(target)) found.push(target);
  }
  return found;
};

// Depth-first, dependencies before dependents, so shared CSS lands first.
function cssFor(entries: string[]): string[] {
  const seen = new Set<string>();
  const css: string[] = [];
  const visit = (file: string) => {
    if (seen.has(file)) return;
    seen.add(file);
    for (const dep of importsOf(file)) visit(dep);
    const own = file.replace(/\.module\.css\.js$/, '.module.css');
    if (own !== file && fs.existsSync(own) && !css.includes(own)) css.push(own);
  };
  entries.forEach(visit);
  return css;
}

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

const baseCss = path.join(mods, 'index.css');
fs.copyFileSync(baseCss, path.join(out, 'base.css'));

const compDir = path.join(mods, 'components');
const index: Record<string, string[]> = {};
for (const dir of fs.readdirSync(compDir)) {
  const full = path.join(compDir, dir);
  if (!fs.statSync(full).isDirectory()) continue;
  const entries = fs.readdirSync(full).filter((f) => f.endsWith('.js') && !f.endsWith('.module.css.js') && !f.includes('.stories.')).map((f) => path.join(full, f));
  const files = cssFor(entries);
  if (!files.length) continue;
  fs.writeFileSync(path.join(out, `${dir}.css`), files.map((f) => `/* ${rel(f)} */\n${fs.readFileSync(f, 'utf8')}`).join('\n'));
  index[dir] = files.map(rel);
}
fs.writeFileSync(path.join(out, 'index.json'), JSON.stringify(index, null, 2));
fs.rmSync(mods, { recursive: true, force: true });
console.log(`css entries: base + ${Object.keys(index).length} components`);
