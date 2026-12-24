import { expect, test, type Page } from '@playwright/test';

const panel = (page: Page) => page.locator('main .panel');
const heading = (page: Page) => panel(page).getByRole('heading', { level: 2 });
const choices = (page: Page) => page.getByRole('group', { name: 'Meniň çaklamam:' }).getByRole('button');
const given = (page: Page) => panel(page).locator('.given');
const mode = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const cut = (page: Page) => page.locator('svg.round-scene polygon.cut');
const ghost = (page: Page) => page.locator('svg.round-scene polygon.removed');
const chord = (page: Page) => page.locator('svg.round-side .chord');
const gamma = (page: Page) => page.locator('svg.round-side .gamma');
const shape = (page: Page) => page.getByRole('img', { name: /Kesigiň hakyky şekli/ });

async function nothingGivenAway(page: Page) {
  await expect(page.locator('svg.round-side')).toBeVisible();
  await expect(cut(page)).toHaveCount(0);
  await expect(ghost(page)).toHaveCount(0);
  await expect(chord(page)).toHaveCount(0);
  await expect(gamma(page)).toHaveCount(0);
  await expect(page.locator('.round-result')).toHaveCount(0);
  await expect(shape(page)).toHaveCount(0);
}

test.beforeEach(async ({ page }) => {
  await page.goto('/#aylanma');
});

test('opens with a task: a question, four choices, and nothing that gives the cut away', async ({ page }) => {
  await expect(mode(page, 'Ýumuş')).toHaveAttribute('aria-pressed', 'true');
  await expect(heading(page)).toHaveText(/\?$/);
  await expect(given(page)).toHaveText(/^(Konus|Silindr|Şar): .+ sm\. Tekizlik /);
  await expect(choices(page)).toHaveCount(4);
  await expect(page.getByRole('group', { name: 'Jisim', exact: true })).toHaveCount(0);
  await expect(page.getByRole('slider')).toHaveCount(0);
  await nothingGivenAway(page);
});

test('a guess opens the cut, the verdict and the worked solution', async ({ page }) => {
  await choices(page).first().click();
  await expect(heading(page)).toHaveText(/^(Dogry|Nädogry)/);
  await expect(cut(page)).toHaveCount(1);
  await expect(page.locator('.round-result .readout')).toBeVisible();
  await expect(chord(page)).toHaveCount(1);
  await page.getByText('Çözülişi').click();
  await expect(panel(page).locator('.solution li').first()).toBeVisible();
  // There is no AI tutor for Aýlanma yet.
  await expect(panel(page).locator('.tutor')).toHaveCount(0);
});

/** The answer worked out from the words of the task alone, as the choice reads. */
function expected(question: string, task: string): string {
  const number = (pattern: RegExp) => Number((pattern.exec(task)?.[1] ?? 'NaN').replace(',', '.'));
  const [r, h, R, d] = [number(/r = ([\d,]+) sm/), number(/h = ([\d,]+) sm/), number(/R = ([\d,]+) sm/), number(/d = ([\d,]+) sm/)];
  const theta = task.includes('esasa parallel') ? 0 : task.includes('oka parallel') ? 90 : number(/ (\d+)° burç/);
  const at = number(/oky ([\d,]+) sm beýiklikde/);
  if (question.includes('egri')) {
    const gamma = (Math.atan2(h, r) * 180) / Math.PI;
    return theta === 0 ? 'tegelek' : Math.abs(theta - gamma) < 1e-6 ? 'parabola' : theta < gamma ? 'ellips' : 'giperbola';
  }
  if (question.includes('radiusy')) return `${Math.sqrt(R * R - d * d)} sm`;
  if (question.includes('meýdany')) return task.startsWith('Şar') ? `${R * R - d * d}π sm²` : `${2 * r * r}π sm²`;
  if (theta === 0) return 'tegelek';
  if (theta === 90) return 'gönüburçluk';
  const reach = r * Math.tan((theta * Math.PI) / 180);
  return at - reach >= 0 && at + reach <= h ? 'ellips' : 'ellipsiň bölegi';
}

test('the answer named after the guess is the one the task’s numbers give', async ({ page }) => {
  for (let i = 0; i < 12; i++) {
    const question = (await heading(page).textContent()) ?? '';
    const task = (await given(page).textContent()) ?? '';
    await choices(page).first().click();
    const verdict = (await heading(page).textContent()) ?? '';
    const answer = /^Dogry, (.+)!$/.exec(verdict)?.[1] ?? /Dogry jogap: (.+)$/.exec(verdict)?.[1];
    expect(answer, `${question} ${task}`).toBe(expected(question, task));
    await page.getByRole('button', { name: 'Täze ýumuş' }).click();
    await nothingGivenAway(page);
  }
});

test('a new task hides the cut again; free mode goes on from the task, and back gives a new task', async ({ page }) => {
  const first = await given(page).textContent();
  await choices(page).first().click();
  await page.getByRole('button', { name: 'Täze ýumuş' }).click();
  await nothingGivenAway(page);

  const task = (await given(page).textContent()) ?? '';
  const solid = /^(Konus|Silindr|Şar)/.exec(task)?.[1] ?? '';
  await mode(page, 'Erkin').click();
  await expect(page.getByRole('group', { name: 'Jisim' }).getByRole('button', { name: solid, exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.round-result .readout')).toBeVisible();
  await expect(choices(page)).toHaveCount(0);

  await mode(page, 'Ýumuş').click();
  await expect(choices(page)).toHaveCount(4);
  await nothingGivenAway(page);
  expect(first).toBeTruthy();
});

test('a copied link brings the same task to another student', async ({ page, browser, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  const task = await given(page).textContent();
  await page.getByRole('button', { name: 'Ýumşuň salgysyny göçür' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Salgy göçürildi' })).toBeVisible();
  const link = await page.evaluate(() => navigator.clipboard.readText());
  expect(link).toMatch(/#aylanma\?task=[0-9a-z]{1,7}$/);

  const student = await browser.newPage();
  await student.goto(link);
  await expect(given(student)).toHaveText(task ?? '');
  await student.close();
});

test('a link that cannot be read opens a task as usual, with no error', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('about:blank');
  await page.goto('/#aylanma?task=zzzzzzzz');
  await expect(choices(page)).toHaveCount(4);
  expect(errors).toEqual([]);
});
