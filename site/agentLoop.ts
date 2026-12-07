// `virtual:agent-loop`: what the `ygg-ui` command really prints, captured when the site is built, so
// the pages can't claim something the tool doesn't do. Needs `yarn build` to have run.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import type { Plugin } from 'vite';

const GUESS = `export function RemovePlayer() {
  return (
    <button
      style={{ color: '#e11d48' }}
      onClick={() => window.confirm('Remove?')}
    >
      Remove
    </button>
  );
}
`;
const GUESS_CSS = `.row {
  gap: var(--ygg-spacing-mediun);
}
`;

export function agentLoop(root: string): Plugin {
  const id = '\0virtual:agent-loop';
  const bin = path.join(root, 'bin/ygg-ui.mjs');

  const capture = () => {
    const app = mkdtempSync(path.join(tmpdir(), 'ygg-loop-'));
    mkdirSync(path.join(app, 'src'));
    writeFileSync(path.join(app, 'src/RemovePlayer.tsx'), GUESS);
    writeFileSync(path.join(app, 'src/Row.module.css'), GUESS_CSS);
    const run = (...args: string[]) => {
      try {
        return execFileSync(process.execPath, [bin, ...args], { cwd: app, encoding: 'utf8' }).trim();
      } catch (error) {
        // `check` exits 1 when it finds something, which here is the point.
        return String((error as { stdout?: string }).stdout ?? error).trim();
      }
    };
    const out = {
      guess: GUESS.trim(),
      search: run('search', 'delete', 'confirmation'),
      docs: run('docs', 'AlertDialog'),
      recipes: run('recipe'),
      check: run('check', 'src'),
    };
    rmSync(app, { recursive: true, force: true });
    const empty = Object.entries(out).filter(([, value]) => !value);
    if (empty.length) throw new Error(`ygg-ui printed nothing for: ${empty.map(([name]) => name).join(', ')}`);
    return out;
  };

  return {
    name: 'agent-loop',
    resolveId: (source) => (source === 'virtual:agent-loop' ? id : undefined),
    load(source) {
      if (source !== id) return;
      if (!existsSync(path.join(root, 'dist/docs/index.json'))) this.error('Run `yarn build` first: the site shows real output from the built `ygg-ui` command.');
      return Object.entries(capture())
        .map(([name, value]) => `export const ${name} = ${JSON.stringify(value)};`)
        .join('\n');
    },
  };
}
