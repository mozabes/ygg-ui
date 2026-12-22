#!/usr/bin/env tsx
/** llms.txt / llms-full.txt for the site, built from the docs that ship with the package. */
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const OUT = join(ROOT, 'site/public');
const SITE = 'https://ygg-ui.mikeobrien.io';
const read = (file: string) => readFileSync(join(ROOT, file), 'utf8').trim();

mkdirSync(OUT, { recursive: true });

// The per-component references, so an agent with only a URL can read one at a time.
const DOCS = join(ROOT, 'dist/docs');
if (!existsSync(join(DOCS, 'index.json'))) throw new Error('Run `yarn build` first: llms.txt links the generated references.');
rmSync(join(OUT, 'docs'), { recursive: true, force: true });
cpSync(DOCS, join(OUT, 'docs'), { recursive: true });
cpSync(join(ROOT, 'LAYOUT.md'), join(OUT, 'docs/LAYOUT.md'));
const { files } = JSON.parse(readFileSync(join(DOCS, 'index.json'), 'utf8')) as { files: Record<string, string> };
const references = Object.entries(files).map(([name, file]) => `- [${name}](${SITE}/docs/${file})`).join('\n');
const index = `# ygg-ui

> A React component library (@mozabes/ygg-ui) with no dependencies beyond React, built for people and coding agents.

## Docs
- [Everything in one file](${SITE}/llms-full.txt): AGENTS.md, COMPONENTS.md, LAYOUT.md and README.md
- [Layout guide](${SITE}/docs/LAYOUT.md): which piece to use, and what each does on a narrow screen
- [Storybook](${SITE}/storybook/index.html): every component, live
- [Source](https://github.com/mozabes/ygg-ui)

## Recipes
${['sign-in', 'list', 'settings', 'dashboard'].map((r) => `- [${r}](${SITE}/docs/recipes/${r}.tsx)`).join('\n')}

## Page shapes
${readdirSync(join(DOCS, 'layouts')).map((f) => `- [${f.replace('.tsx', '')}](${SITE}/docs/layouts/${f})`).join('\n')}

## Component references
${references}
`;

writeFileSync(join(OUT, 'llms.txt'), index);
writeFileSync(join(OUT, 'llms-full.txt'), ['AGENTS.md', 'COMPONENTS.md', 'LAYOUT.md', 'README.md'].map(read).join('\n\n---\n\n') + '\n');
console.log('llms: wrote site/public/llms.txt and llms-full.txt');
