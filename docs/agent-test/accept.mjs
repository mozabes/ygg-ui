// Opens built results of the agent test and does what tasks.md describes.
// node docs/agent-test/accept.mjs <task> <app folder>... (each folder already built with `vite build`)
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { chromium } from 'playwright';
import { preview } from 'vite';

const axe = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const T = { timeout: 3000 };
const seen = (l) => l.first().waitFor({ state: 'visible', ...T });
const gone = async (l) => { for (let i = 0; i < 30; i++) { if (!(await l.count()) || !(await l.first().isVisible())) return; await new Promise((r) => setTimeout(r, 100)); } throw new Error('still there'); };
const button = (p, name) => p.getByRole('button', { name, exact: true }).locator('visible=true').first();
/** A message in the list: something to press with a sender, a subject and a time on it, not a toast or the open message. */
const row = (p, text) => p.locator('button, a, [role=option], [role=button], tbody tr').filter({ hasText: text }).filter({ hasText: /\d|day|Mon|Tue|Wed|Thu|Fri|Sat|Sun/ }).filter({ hasNotText: /^\s*(Undo|All|Unread|Archive|Back)[\s\d()]*$/ }).locator('visible=true');
const must = (ok, message) => { if (!ok) throw new Error(message); };

const TASKS = {
  report: [
    ['the empty opponent is refused', async (p) => { await button(p, 'Next').click(T); await seen(p.getByText('Enter an opponent')); }],
    ['step 1 moves on', async (p) => { await p.getByLabel(/^Opponent/).fill('Otters', T); await button(p, 'Next').click(T); await seen(p.getByLabel(/^Our goals/)); }],
    ['goals and player are picked', async (p) => {
      await p.getByLabel(/^Our goals/).first().fill('3', T); await p.getByLabel(/^Their goals/).first().fill('1', T);
      const player = p.getByLabel(/^Player of the match/).first(); await player.click(T); await p.keyboard.type('sato'); await p.getByRole('option', { name: 'Mo Sato' }).click(T);
    }],
    ['going back keeps the opponent', async (p) => { await button(p, 'Back').click(T); must((await p.getByLabel(/^Opponent/).inputValue(T)) === 'Otters', 'lost'); await button(p, 'Next').click(T); must((await p.getByLabel(/^Our goals/).first().inputValue(T)) === '3', 'goals lost'); }],
    ['the review shows it all', async (p) => { await button(p, 'Next').click(T); await seen(button(p, 'Submit report')); const text = await p.locator('body').innerText(); for (const w of ['Otters', 'Mo Sato', '3', '1']) must(text.includes(w), `no ${w}`); }],
    ['submitting says so and resets', async (p) => { await button(p, 'Submit report').click(T); await seen(p.getByText('Report sent')); must((await p.getByLabel(/^Opponent/).inputValue(T)) === '', 'not reset'); }],
  ],
  messages: [
    ['starts with nothing open', async (p) => { await seen(p.getByText('Pick a message')); await seen(p.getByText('Saturday lift')); }],
    ['opening shows the message', async (p) => { await p.getByText('Saturday lift').first().click(T); await gone(p.getByText('Pick a message')); await seen(button(p, 'Archive')); }],
    ['archiving removes it, Undo restores it', async (p) => { await button(p, 'Archive').click(T); await seen(p.getByRole('button', { name: 'Undo' })); await gone(row(p, 'Saturday lift')); await p.getByRole('button', { name: 'Undo' }).first().click(T); await seen(row(p, 'Saturday lift')); }],
    ['read messages leave Unread, which ends empty', async (p) => {
      const pick = (name) => p.locator('[role=tab],[role=radio],button,label').filter({ hasText: new RegExp(`^${name}`) }).locator('visible=true').first();
      for (let i = 0; i < 4; i++) {
        await pick('All').click(T); await pick('Unread').click(T); await p.waitForTimeout(250);
        if (await p.getByText('All caught up').count()) return;
        must(!(await row(p, 'Saturday lift').count()), 'a read message is still listed');
        await row(p, /./).first().click(T);
      }
      throw new Error('never ends');
    }],
    ['a phone shows one side at a time', async (p) => {
      await p.setViewportSize({ width: 390, height: 800 }); await p.reload(); await seen(p.getByText('Saturday lift')); must(!(await p.getByText('Pick a message').locator('visible=true').count()), 'both sides');
      await p.getByText('Saturday lift').first().click(T); await seen(button(p, 'Archive')); await p.getByRole('button', { name: /^Back/ }).or(p.getByRole('link', { name: /^Back/ })).first().click(T); await gone(button(p, 'Archive'));
    }],
  ],
  billing: [
    ['Club is chosen, one at a time', async (p) => {
      const plan = (n) => p.getByRole('radio', { name: new RegExp(n) }).first(); must(await plan('Club').isChecked(T), 'Club not chosen');
      await plan('League').click({ ...T, force: true }).catch(() => p.getByText('League').first().click(T)); must((await plan('League').isChecked()) && !(await plan('Club').isChecked()), 'not exclusive');
    }],
    ['ten invoices to a page', async (p) => { must((await p.locator('tbody tr').count()) === 10, `${await p.locator('tbody tr').count()} rows`); }],
    ['amounts sort as numbers', async (p) => {
      const head = p.locator('thead th').filter({ hasText: /Amount/ }).getByRole('button'); await head.click(T); await p.waitForTimeout(150);
      const at = await p.locator('thead th').evaluateAll((t) => t.findIndex((x) => /Amount/.test(x.textContent))); const n = (await p.locator(`tbody tr td:nth-child(${at + 1})`).allInnerTexts()).map((x) => +x.replace(/[^\d.]/g, ''));
      must(n.every((x, i) => !i || x >= n[i - 1]) || n.every((x, i) => !i || x <= n[i - 1]), n.join());
    }],
    ['payment is edited in a panel', async (p) => { await button(p, 'Edit payment').click(T); await p.getByLabel(/^Name on card/).fill('Ana Kim', T); await button(p, 'Save').click(T); await seen(p.getByText('Payment updated')); await gone(p.getByLabel(/^Name on card/)); }],
    ['cancelling asks first', async (p) => { await button(p, 'Cancel subscription').click(T); await button(p, 'Yes, cancel').click(T); await seen(p.getByText('Cancelled')); await gone(button(p, 'Cancel subscription')); }],
  ],
};

const [task, ...folders] = process.argv.slice(2);
const browser = await chromium.launch();
for (const folder of folders) {
  const server = await preview({ root: resolve(folder), logLevel: 'silent', preview: { port: 0 } });
  const page = await browser.newPage({ viewport: { width: 1200, height: 900 }, colorScheme: 'dark' });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && !/favicon|404/.test(m.text()) && errors.push(m.text().slice(0, 200)));
  await page.goto(server.resolvedUrls.local[0]);
  await page.waitForTimeout(500);
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${folder.split('/').at(-1)}.png` });
  await page.evaluate(axe);
  const violations = await page.evaluate(async () => (await window.axe.run()).violations.filter((v) => v.id !== 'region').map((v) => `${v.id} (${v.nodes.length})`));
  const failed = [];
  for (const [name, run] of TASKS[task]) await run(page).catch((e) => failed.push(`${name}: ${e.message.split('\n')[0].slice(0, 140)}`));
  console.log(JSON.stringify({ app: folder.split('/').at(-1), passed: TASKS[task].length - failed.length, of: TASKS[task].length, failed, errors, violations }));
  await page.close();
  await server.close();
}
await browser.close();
