// Collects the requests the site itself sends the tutor, one before and one after the guess for
// each tool, so models are compared on what students will really ask about.
// Run: npm run build:e2e && npm run preview (in another terminal), then node worker/eval/capture.mjs
import { writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const SITE = 'http://localhost:4180/';
// Fixed tasks, so the set is the same every time it is collected.
const TASKS = ['kesik?task=cube-6-1', 'matrisa?task=2', 'funksiya?task=3', 'yzygiderlik?task=4', 'ahtimallyk?task=5'];

const browser = await chromium.launch();
const page = await browser.newPage();
const sent = [];
await page.route('**/tutor-test/tutor', async (route) => {
  sent.push(route.request().postDataJSON());
  await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ text: '…' }) });
});

const cases = [];
for (const task of TASKS) {
  await page.goto('about:blank');
  await page.goto(SITE + '#' + task);
  const tutor = page.locator('main .panel details.tutor');
  await tutor.locator('summary').click();
  await tutor.locator('.text-button').click();
  await page.waitForFunction((count) => document.querySelectorAll('.tutor .turn-tutor').length === count, 1);
  const before = sent.at(-1);
  // The last choice: often a wrong one, which is what the tutor is for after the guess.
  const choices = page.locator('main .panel .choices button, main .panel .guesses button');
  await choices.last().click();
  await tutor.locator('textarea').fill('Näme üçin beýle?');
  await tutor.locator('button[type=submit]').click();
  await page.waitForFunction(() => document.querySelectorAll('.tutor .turn-tutor').length >= 1);
  await page.waitForTimeout(200);
  const after = sent.at(-1);
  const tool = task.split('?')[0];
  cases.push({ name: `${tool}, before the guess`, request: { ...before, turns: [] } });
  cases.push({ name: `${tool}, after the guess`, request: { ...after, turns: [] } });
}
await browser.close();
writeFileSync(new URL('./requests.json', import.meta.url), JSON.stringify(cases, null, 2) + '\n');
console.log(`${cases.length} cases`);
