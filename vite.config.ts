/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { playwright } from '@vitest/browser-playwright';
const dirname = import.meta.dirname;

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
      // One file per source file, readable: an app's bundler then keeps only what the app imports.
      output: { preserveModules: true, preserveModulesRoot: 'src' },
    },
    sourcemap: true,
    minify: false,
    cssMinify: true,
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
      },
    }],
  },
});
