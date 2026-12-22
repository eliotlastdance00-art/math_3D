import { expect, test, type Page } from '@playwright/test';

const heading = (page: Page) => page.locator('main .panel').getByRole('heading', { level: 2 });
const choices = (page: Page) => page.getByRole('group', { name: 'Meniň çaklamam:' }).getByRole('button');
const inside = (page: Page) => page.locator('.outcome-scene g.inside');

/** The event read off the page and counted here, apart from the app's own counting. */
function count(given: string, sum?: number): [number, number] {
  const isCoin = given.includes('teňňe');
  const values = isCoin ? [0, 1] : [1, 2, 3, 4, 5, 6];
  const thirds = given.startsWith('3') ? values : [null];
  const wanted = sum ?? Number(/jemi (\d+)|san (\d+) gezek/.exec(given)?.slice(1).find(Boolean));
  let [m, n] = [0, 0];
  for (const a of values)
    for (const b of values)
      for (const c of thirds) {
        const all = c === null ? [a, b] : [a, b, c];
        n++;
        const total = all.reduce((s, v) => s + v, 0);
        const isIn = given.includes('hiç bolmanda')
          ? all.includes(isCoin ? 1 : 6)
          : given.includes('hemmesinde deň')
            ? new Set(all).size === 1
            : given.includes('hemmesinde jübüt')
              ? all.every((v) => v % 2 === 0)
              : total === wanted;
        if (isIn) m++;
      }
  return [m, n];
}

const read = (text: string) => {
  const [p, q = 1] = text.split('/').map(Number);
  return (p as number) / (q as number);
};

async function rightAnswer(page: Page): Promise<string> {
  const question = (await heading(page).textContent()) ?? '';
  const given = (await page.locator('.given').textContent()) ?? '';
  const pair = /(\d+) ýa-da (\d+)/.exec(question);
  if (pair) {
    const [a, b] = [Number(pair[1]), Number(pair[2])];
    const [ma, mb] = [count(given, a)[0], count(given, b)[0]];
    return ma === mb ? 'deň' : String(ma > mb ? a : b);
  }
  const [m, n] = count(given);
  if (question.includes('näçe netijesi')) return String(m);
  expect(question).toBe('P(A) näçä deň?');
  const options = await choices(page).allTextContents();
  return options.find((option) => Math.abs(read(option) - m / n) < 1e-9) ?? 'none';
}

test.beforeEach(async ({ page }) => {
  await page.goto('/#ahtimallyk');
});

test('opens with 9 or 10, and nothing gives the answer away', async ({ page }) => {
  await expect(heading(page)).toHaveText('Haýsy jem köp düşer: 9 ýa-da 10?');
  await expect(choices(page)).toHaveText(['9', '10', 'deň']);
  await expect(page.locator('.outcome-scene g.outside')).toHaveCount(216);
  await expect(inside(page)).toHaveCount(0);
  await expect(page.locator('.chance-value')).toHaveCount(0);
  await expect(page.locator('.experiment')).toHaveCount(0);
});

test('after a wrong guess both sums can be seen and tried', async ({ page }) => {
  await choices(page).getByText('deň').click();
  await expect(heading(page)).toHaveText('Nädogry. Dogry jogap: 10');
  await expect(page.getByText('Seniň çaklamaň: deň.')).toBeVisible();
  await expect(page.locator('.panel')).toContainText(/Jemi 9: 3\s·\s6 \+ 2\s·\s3 \+ 1\s=\s25\.\sJemi 10: 3\s·\s6 \+ 3\s·\s3\s=\s27\./);
  await expect(inside(page)).toHaveCount(27);
  await page.getByRole('button', { name: 'Jemi 9', exact: true }).click();
  await expect(inside(page)).toHaveCount(25);
  await page.getByRole('button', { name: '100 gezek', exact: true }).click();
  await expect(page.locator('.experiment .chance-value')).toHaveText(/\/100 = /);
  // A new task is a new experiment.
  await page.getByRole('button', { name: 'Täze ýumuş' }).click();
  await expect(page.locator('.experiment')).toHaveCount(0);
  await expect(page.locator('.last-throw')).toHaveCount(0);
});

test('the right guess is confirmed and the event shown, many tasks in a row', async ({ page }) => {
  const kinds = new Set<string>();
  for (let round = 0; round < 24; round++) {
    const question = (await heading(page).textContent()) ?? '';
    kinds.add(question.replace(/\d+/g, ''));
    const given = (await page.locator('.given').textContent()) ?? '';
    const answer = await rightAnswer(page);
    await choices(page).getByText(answer, { exact: true }).click();
    await expect(heading(page)).toHaveText(`Dogry, ${answer}!`);
    await expect(heading(page)).toBeFocused();
    if (given.includes('A waka')) await expect(inside(page)).toHaveCount(count(given)[0]);
    await page.getByRole('button', { name: 'Täze ýumuş' }).click();
    await expect(inside(page)).toHaveCount(0);
  }
  expect(kinds.size).toBe(3);
});

test('free mode goes on from the task’s event; a new task comes back after', async ({ page }) => {
  await page.getByRole('button', { name: 'Erkin', exact: true }).click();
  await expect(page.locator('.chance-value')).toHaveText('P(A) = m/n = 27/216 = 0,125');
  await page.getByRole('button', { name: 'Teňňe', exact: true }).click();
  await page.getByRole('button', { name: 'Ýumuş', exact: true }).click();
  await expect(choices(page).first()).toBeVisible();
  await expect(inside(page)).toHaveCount(0);
});
