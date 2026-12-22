// The built site, opened in a browser: is it styled, and does axe find anything? `yarn test:site`
// (needs `yarn build-site`). The demos are live components, so this covers them on a real page too.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import test, { after, before } from 'node:test';
import { chromium } from 'playwright';
import { preview } from 'vite';

const axe = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
let server, browser;

before(async () => {
  server = await preview({ configFile: resolve(import.meta.dirname, '../site/vite.config.ts'), logLevel: 'silent', preview: { port: 5292 } });
  browser = await chromium.launch();
});
after(async () => {
  await browser?.close();
  await server?.close();
});

for (const theme of ['dark', 'light']) {
  test(`every page is styled and accessible in ${theme}`, async (t) => {
    for (const path of ['', 'components', 'layout', 'agents', 'theming']) {
      await t.test(`/${path}`, async () => {
        const page = await browser.newPage({ colorScheme: theme, reducedMotion: 'reduce' });
        const errors = [];
        page.on('pageerror', (e) => errors.push(e.message));
        await page.goto(new URL(path, server.resolvedUrls.local[0]).href);
        await page.getByRole('heading', { level: 1 }).first().waitFor();
        // Colours that are still fading from the other theme would be measured halfway.
        await page.addStyleTag({ content: '*, *::before, *::after { transition: none !important; }' });
        await page.evaluate((name) => document.documentElement.classList.replace(name === 'dark' ? 'ygg-theme-light' : 'ygg-theme-dark', `ygg-theme-${name}`), theme);
        assert.deepEqual(errors, []);
        // A token, and a component's own rule: the stylesheet can go missing without breaking the build.
        const [token, nav] = await page.evaluate(() => [getComputedStyle(document.documentElement).getPropertyValue('--ygg-spacing-medium'), getComputedStyle(document.querySelector('nav')).display]);
        assert.ok(token, 'the tokens are missing');
        assert.equal(nav, 'flex', 'the component styles are missing');
        await page.evaluate(axe);
        // Two demos belong at the top of a page, not in the middle of one: AppShell has its own <main>, Hero its own h1.
        await page.evaluate(() => document.querySelectorAll('[aria-label="AppShell demo"], #page h1').forEach((el) => el.remove()));
        // axe reads a branch's whole subtree as its text; a tree item is rightly named by its own label.
        const found = await page.evaluate(async () => (await window.axe.run({ exclude: ['[role=tree]'] })).violations.map((v) => `${v.id}: ${v.nodes.map((n) => `${n.target.join(' ')} (${n.any[0]?.message ?? ''})`).join(', ')}`));
        assert.deepEqual(found, []);
        await page.close();
      });
    }
  });
}
