import { expect, test, type Page } from '@playwright/test';

type Terms = Record<'x^2' | 'y^2' | 'xy' | 'x' | 'y', number>;

/** The task's formula, read off the page into its coefficients: written here, apart from the app. */
async function givenTerms(page: Page): Promise<Terms> {
  const text = (await page.locator('main .formula-text').inputValue()).replace(/\s+/g, '');
  const terms: Terms = { 'x^2': 0, 'y^2': 0, xy: 0, x: 0, y: 0 };
  for (const [, sign, size, name] of text.matchAll(/([+-]?)(\d*)(x\^2|y\^2|xy|x|y)/g)) {
    terms[name as keyof Terms] = (sign === '-' ? -1 : 1) * (size ? Number(size) : 1);
  }
  return terms;
}

/** A(x₀; y₀) from the question, decimal commas and all. */
const pointIn = (question: string) => {
  const found = /A\((−?[\d,]+); (−?[\d,]+)\)/.exec(question);
  if (!found) throw new Error(`no point in: ${question}`);
  const read = (text = '') => Number(text.replace('−', '-').replace(',', '.'));
  return [read(found[1]), read(found[2])] as const;
};

const sign = (value: number) => (value > 0 ? 'položitel' : value < 0 ? 'otrisatel' : 'nola deň');

/** The right answer worked out here, independently of the app. */
async function rightAnswer(page: Page): Promise<string> {
  const question = (await page.locator('main .panel').getByRole('heading', { level: 2 }).textContent()) ?? '';
  const t = await givenTerms(page);
  if (question === 'Bu funksiýanyň dereje çyzyklary nähili çyzyklar?') {
    if (t['x^2'] === 0 && t['y^2'] === 0 && t.xy === 0) return 'göni çyzyklar';
    const discriminant = t.xy ** 2 - 4 * t['x^2'] * t['y^2'];
    if (discriminant > 0) return 'giperbolalar';
    return t['x^2'] === t['y^2'] && t.xy === 0 ? 'töwerekler' : 'ellipsler';
  }
  const [x, y] = pointIn(question);
  const fx = 2 * t['x^2'] * x + t.xy * y + t.x;
  const fy = 2 * t['y^2'] * y + t.xy * x + t.y;
  if (question.includes('f′x hususy önümiň alamaty')) return sign(fx);
  if (question.includes('f′y hususy önümiň alamaty')) return sign(fy);
  if (question.includes('f′x hususy önüm näçä deň')) return String(fx).replace('-', '−');
  throw new Error(`unknown question: ${question}`);
}

const choices = (page: Page) => page.getByRole('group', { name: 'Meniň çaklamam:' }).getByRole('button');
const heading = (page: Page) => page.locator('main .panel').getByRole('heading', { level: 2 });

test.beforeEach(async ({ page }) => {
  await page.goto('/#funksiya');
});

test('opens with a task: the formula is given and no cut gives the answer away', async ({ page }) => {
  await expect(page.getByRole('button', { name: 'Ýumuş', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('main .formula-text')).toHaveAttribute('readonly', '');
  await expect(page.locator('.tangent')).toHaveCount(0);
  await expect(page.locator('.surface-scene polygon[fill-opacity="0.14"]')).toHaveCount(0);
  expect(await choices(page).count()).toBeGreaterThanOrEqual(3);
});

test('the right guess is confirmed, the cut drawn and explained, many tasks in a row', async ({ page }) => {
  for (let round = 0; round < 16; round++) {
    const question = (await heading(page).textContent()) ?? '';
    const answer = await rightAnswer(page);
    if (!question.startsWith('Bu funksiýanyň')) await expect(page.locator('.point-a')).toHaveCount(1);
    await choices(page).getByText(answer, { exact: true }).click();
    await expect(heading(page)).toHaveText(`Dogry, ${answer}!`);
    await expect(heading(page)).toBeFocused();
    // The cut that answers it is now drawn, with the sentence that reads it.
    await expect(page.getByText(/dereje çyzygy\.|nokatda f′[xy] = tg/)).toBeVisible();
    if (!question.startsWith('Bu funksiýanyň')) await expect(page.locator('.tangent')).toHaveCount(1);
    await page.getByRole('button', { name: 'Täze ýumuş' }).click();
    await expect(heading(page)).not.toHaveText(question);
  }
});

test('a wrong guess shows the answer and what was guessed', async ({ page }) => {
  const answer = await rightAnswer(page);
  const wrong = choices(page).filter({ hasNotText: new RegExp(`^${answer}$`) }).first();
  const guessed = (await wrong.textContent()) ?? '';
  await wrong.click();
  await expect(heading(page)).toHaveText(`Nädogry. Dogry jogap: ${answer}`);
  await expect(page.getByText(`Seniň çaklamaň: ${guessed}.`)).toBeVisible();
});

test('free mode goes on from the task’s function; a new task comes back after', async ({ page }) => {
  const given = await page.locator('main .formula-text').inputValue();
  await page.getByRole('button', { name: 'Erkin', exact: true }).click();
  const field = page.getByRole('textbox', { name: 'z = f(x, y) funksiýanyň formulasy' });
  await expect(field).toHaveValue(given);
  await expect(field).not.toHaveAttribute('readonly');
  await page.getByRole('button', { name: 'Ýumuş', exact: true }).click();
  await expect(page.locator('main .formula-text')).toHaveAttribute('readonly', '');
  await expect(choices(page).first()).toBeVisible();
});
