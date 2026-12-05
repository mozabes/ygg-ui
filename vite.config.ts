/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { fileURLToPath } from 'node:url';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { playwright } from '@vitest/browser-playwright';
const dirname = typeof __dirname !== 'undefined' ? __dirname : path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react()],
  build: {
    lib: {
      // Two entries: the component surface and the token surface. The `./tokens`
      // subpath export previously shipped .d.ts files with no JS behind them.
      entry: {
        ygg: path.resolve(dirname, 'src/ygg.ts'),
        'tokens/index': path.resolve(dirname, 'src/tokens/index.ts'),
      },
      formats: ['es'],
      fileName: (_format, name) => `${name}.js`,
      // Multi-entry lib builds default the stylesheet to style.css; pin it so
      // the `./styles` export keeps resolving to dist/ygg.css.
      cssFileName: 'ygg',
    },
    rollupOptions: {
      external: ['react', 'react-dom', 'react/jsx-runtime'],
    },
    sourcemap: true,
    minify: true,
  },
  test: {
    projects: [{
      extends: true,
      plugins: [
        storybookTest({
          configDir: path.join(dirname, '.storybook'),
        }),
      ],
      test: {
        name: 'storybook',
        browser: {
          enabled: true,
          headless: true,
          provider: playwright({}),
          instances: [{
            browser: 'chromium',
          }],
        },
        setupFiles: ['.storybook/vitest.setup.ts'],
      },
    }],
  },
});
