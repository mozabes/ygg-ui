import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');

export interface ComponentTokens {
  /** Optional overrides and what each falls back to. */
  optional: Map<string, string>;
  /** Set by a component for its own CSS. Not for apps. */
  internal: Set<string>;
}

/**
 * Tokens a component reads with a fallback (`var(--ygg-card-shadow, …)`) that no theme sets. One a
 * component sets for itself (`--ygg-filled-bg: …`) is its own business, not an override.
 */
export function componentTokens(themeNames: Set<string>): ComponentTokens {
  const read = new Map<string, string>();
  const internal = new Set<string>();
  const sources = ['src/components', 'src/internal'].flatMap((dir) =>
    readdirSync(join(ROOT, dir), { recursive: true, encoding: 'utf8' })
      .filter((f) => /\.(css|tsx?)$/.test(f) && !f.includes('.stories.'))
      .map((f) => join(dir, f)),
  );
  for (const file of [...sources, 'src/index.css']) {
    const code = readFileSync(join(ROOT, file), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    for (const m of code.matchAll(/var\(\s*--ygg-([a-z0-9-]*[a-z0-9])\s*,/g)) {
      // The fallback, up to the bracket that closes this var().
      let depth = 1;
      let end = m.index + m[0].length;
      while (end < code.length && depth > 0) {
        if (code[end] === '(') depth++;
        else if (code[end] === ')') depth--;
        end++;
      }
      if (!read.has(m[1])) read.set(m[1], code.slice(m.index + m[0].length, end - 1).replace(/\s+/g, ' ').trim());
    }
    for (const m of code.matchAll(/--ygg-([a-z0-9-]*[a-z0-9])['"]?\]?\s*:/g)) if (!themeNames.has(m[1])) internal.add(m[1]);
  }
  const optional = new Map([...read].filter(([n]) => !themeNames.has(n) && !internal.has(n)).sort(([a], [b]) => a.localeCompare(b)));
  return { optional, internal };
}
