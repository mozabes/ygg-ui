// What an app pays for the components it imports. `yarn test:size` (needs `yarn build` first).
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import test from 'node:test';
import { gzipSync } from 'node:zlib';
import { build } from 'vite';

const dist = resolve(import.meta.dirname, '../dist/ygg.js');

/** Kilobytes of JavaScript, minified and gzipped, for an app that uses only these. React not counted. */
async function cost(...names) {
  const id = 'virtual:app';
  const out = await build({
    configFile: false,
    logLevel: 'silent',
    plugins: [{ name: 'app', resolveId: (i) => (i === id ? id : null), load: (i) => (i === id ? `import { ${names} } from ${JSON.stringify(dist)}; globalThis.used = [${names}];` : null) }],
    build: { write: false, rollupOptions: { input: id, external: [/^react(-dom)?(\/|$)/] } },
  });
  return gzipSync(out.output.map((o) => o.code ?? '').join('')).length / 1024;
}

for (const [names, limit] of [[['Button'], 2.5], [['Dialog'], 5], [['Table', 'Dialog'], 11]]) {
  test(`${names.join(' and ')} cost under ${limit} KB`, async (t) => {
    const kb = await cost(...names);
    t.diagnostic(`${kb.toFixed(1)} KB`);
    assert.ok(kb < limit, `${kb.toFixed(1)} KB`);
  });
}
