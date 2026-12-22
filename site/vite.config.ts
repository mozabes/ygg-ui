import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import { copyFileSync, mkdirSync, readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { agentLoop } from './agentLoop';
import { ROUTES } from './src/routes';

const here = path.dirname(fileURLToPath(import.meta.url));

// GitHub Pages has no server-side routing: give every route its own copy of the app shell so it
// answers 200, and keep 404.html for anything else.
const staticRoutes = (): Plugin => ({
  name: 'static-routes',
  apply: 'build',
  closeBundle() {
    const dist = path.join(here, 'dist');
    const shell = path.join(dist, 'index.html');
    // Each page shape is a page too, shown in a frame on /layout.
    const shapes = readdirSync(path.join(here, '../examples/layouts')).map((f) => `layout/${f.replace('.tsx', '')}`);
    for (const route of [...ROUTES, ...shapes]) {
      mkdirSync(path.join(dist, route), { recursive: true });
      copyFileSync(shell, path.join(dist, route, 'index.html'));
    }
    copyFileSync(shell, path.join(dist, '404.html'));
  },
});

// "Every component" has to stay true: a folder in src/components without a demo fails the build.
const galleryIsComplete = (): Plugin => ({
  name: 'gallery-is-complete',
  buildStart() {
    const gallery = path.join(here, 'src/gallery');
    const code = readdirSync(gallery).map((f) => readFileSync(path.join(gallery, f), 'utf8')).join('\n');
    const missing = readdirSync(path.join(here, '../src/components')).filter((name) => !code.includes(`id: '${name}'`));
    if (missing.length) this.error(`site/src/gallery has no demo for: ${missing.join(', ')}`);
  },
});

export default defineConfig({
  root: here,
  // https://ygg-ui.mikeobrien.io/ (set SITE_BASE=/folder/ to serve it from a folder)
  base: process.env.SITE_BASE ?? '/',
  plugins: [react(), galleryIsComplete(), agentLoop(path.join(here, '..')), staticRoutes()],
  resolve: {
    // The site uses the library's own source, so every demo is the real component.
    alias: [{ find: /^@mozabes\/ygg-ui$/, replacement: path.resolve(here, '../src/ygg.ts') }],
  },
  server: { port: 5192, fs: { allow: ['..'] } },
  preview: { port: 5192 },
  build: { outDir: 'dist', emptyOutDir: true },
});
