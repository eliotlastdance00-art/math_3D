import { expect, test, type Page } from '@playwright/test';

/** The given matrix, read off the page. */
async function givenMatrix(page: Page): Promise<number[][]> {
  // The tool's code arrives after the address: wait for its nine entries.
  await expect(page.locator('.entry')).toHaveCount(9);
  const values = await page.locator('.entry').evaluateAll((inputs) =>
    inputs.map((input) => Number((input as HTMLInputElement).value.replace('−', '-').replace(',', '.'))),
  );
  return [values.slice(0, 3), values.slice(3, 6), values.slice(6, 9)];
}

const det = ([a, b, c]: number[][]) => {
  const [p = [], q = [], r = []] = [a, b, c];
  return (
    (p[0] ?? 0) * ((q[1] ?? 0) * (r[2] ?? 0) - (q[2] ?? 0) * (r[1] ?? 0)) -
    (p[1] ?? 0) * ((q[0] ?? 0) * (r[2] ?? 0) - (q[2] ?? 0) * (r[0] ?? 0)) +
    (p[2] ?? 0) * ((q[0] ?? 0) * (r[1] ?? 0) - (q[1] ?? 0) * (r[0] ?? 0))
  );
};

/** The right answer worked out here, independently of the app. */
async function rightAnswer(page: Page): Promise<string> {
  const question = (await page.locator('main .panel').getByRole('heading', { level: 2 }).textContent()) ?? '';
  const m = await givenMatrix(page);
  const d = det(m);
  if (question === 'Kubuň göwrümi näçe esse üýtgär?') return `×${Math.abs(d)}`;
  if (question === 'Kub ýasy bolarmy?') return d === 0 ? 'Hawa' : 'Ýok';
  if (question === 'Kub aýna şekili ýaly öwrülermi?') return d < 0 ? 'Hawa' : 'Ýok';
  const basis = /^([ijk]) nirä geçer\?$/.exec(question)?.[1];
  if (!basis) throw new Error(`unknown question: ${question}`);
  const j = 'ijk'.indexOf(basis);
  return `(${m.map((row) => String(row[j]).replace('-', '−')).join('; ')})`;
}

const choices = (page: Page) => page.getByRole('group', { name: 'Meniň çaklamam:' }).getByRole('button');

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#matrisa');
});

test('the first cube is large until the guess; then the picture steps back, and the paper keeps its room', async ({ page }) => {
  const size = async () => (await page.locator('.matrix-stage .cube, .matrix-scene .cube').first().boundingBox())?.width ?? 0;
  expect(await size()).toBeGreaterThan(120);
  await expect(page.locator('.tip')).toContainText('Jogap bereniňden soň');
  await choices(page).first().click();
  await expect(page.getByRole('slider')).toHaveValue('100');
  await expect(page.locator('.tip')).toContainText('Süýşüriji');
});

test('opens with a task: the matrix is given and the slider waits for the guess', async ({ page }) => {
  await expect(page.getByRole('button', { name: 'Ýumuş' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.entry').first()).toHaveAttribute('readonly', '');
  await expect(page.getByRole('slider')).toBeDisabled();
  await expect(page.getByRole('slider')).toHaveValue('0');
  expect(await choices(page).count()).toBeGreaterThanOrEqual(2);
});

test('the right guess is confirmed and explained, many tasks in a row', async ({ page }) => {
  for (let round = 0; round < 12; round++) {
    const answer = await rightAnswer(page);
    await page.getByRole('group', { name: 'Meniň çaklamam:' }).getByRole('button', { name: answer, exact: true }).click();
    const verdict = page.locator('main .panel').getByRole('heading', { level: 2 });
    await expect(verdict).toHaveText(`Dogry, ${answer.replace(/^(Hawa|Ýok)$/, (word) => word.toLowerCase())}!`);
    await expect(verdict).toBeFocused();
    await expect(page.locator('.panel > p').filter({ hasText: /det A = |sütünine geçýär/ })).toBeVisible();
    await expect(page.getByRole('slider')).toBeEnabled();
    await expect(page.getByRole('slider')).toHaveValue('100');
    await page.getByRole('button', { name: 'Täze ýumuş' }).click();
    await expect(page.getByRole('slider')).toHaveValue('0');
  }
});

test('a wrong guess shows the answer and what was guessed', async ({ page }) => {
  const answer = await rightAnswer(page);
  const wrong = choices(page).filter({ hasNotText: new RegExp(`^${answer.replace(/[()]/g, '\\$&')}$`) }).first();
  const guessed = (await wrong.textContent()) ?? '';
  await wrong.click();
  await expect(page.locator('main .panel').getByRole('heading', { level: 2 })).toHaveText(/^Nädogry\. Dogry jogap: /);
  await expect(page.getByText(`Seniň çaklamaň: ${guessed.replace(/^(Hawa|Ýok)$/, (word) => word.toLowerCase())}.`)).toBeVisible();
});

test('free mode starts from the task’s matrix and can be changed; a task comes back after', async ({ page }) => {
  const given = await givenMatrix(page);
  await page.getByRole('button', { name: 'Erkin' }).click();
  expect(await givenMatrix(page)).toEqual(given);
  await expect(page.locator('.entry').first()).not.toHaveAttribute('readonly');
  await expect(page.getByRole('slider')).toBeEnabled();
  await page.getByRole('button', { name: 'Ýumuş' }).click();
  await expect(page.getByRole('slider')).toBeDisabled();
});
