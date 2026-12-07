// Second, throwaway build: one JS + one CSS file per source module (class hashes match the main
// build). scripts/build-css-entries.ts reads its import graph to assemble dist/css/<component>.css.
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: path.join(dirname, 'dist-modules'),
    emptyOutDir: true,
    cssCodeSplit: true,
    minify: false,
    lib: { entry: { ygg: path.join(dirname, 'src/ygg.ts') }, formats: ['es'] },
    rollupOptions: {
      external: ['react', 'react-dom', 'react/jsx-runtime'],
      output: {
        preserveModules: true,
        preserveModulesRoot: 'src',
        entryFileNames: '[name].js',
        assetFileNames: '[name][extname]',
      },
    },
  },
});
