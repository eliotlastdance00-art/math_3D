import { expect, test, type Page } from '@playwright/test';

const formula = (page: Page) => page.locator('main .formula-text');
const heading = (page: Page) => page.locator('main .panel').getByRole('heading', { level: 2 });
const choices = (page: Page) => page.getByRole('group', { name: 'Meniň çaklamam:' }).getByRole('button');
const drawn = (page: Page) => page.locator('.sequence-graph circle');

/** The sequence read off the page and worked out here, apart from the app's own reader. */
async function given(page: Page): Promise<(n: number) => number> {
  const text = (await formula(page).inputValue())
    .replace('n pi', 'n*Math.PI')
    .replace('cos', 'Math.cos')
    .replace(/-n\^/g, '-1*n^')
    .replace(/(\d)n/g, '$1*n')
    .replace(/\^/g, '**');
  return new Function('n', `return ${text}`) as (n: number) => number;
}

const read = (text: string) => {
  const [p, q = 1] = text.replace('−', '-').replace(',', '.').split('/').map(Number);
  return (p as number) / (q as number);
};

/** The right answer by brute force: far terms for a limit, every term for n₀ and monotony. */
async function rightAnswer(page: Page, question: string): Promise<string> {
  const x = await given(page);
  const options = await choices(page).allTextContents();
  if (question.includes('dargaýan')) {
    const [p, q, r] = [x(100000), x(100001), x(200000)] as const;
    return Math.abs(p - q) < 0.01 && Math.abs(p - r) < 0.01 ? 'ýygnanýan' : 'dargaýan';
  }
  if (question.includes('monoton')) {
    const steps = Array.from({ length: 300 }, (_, i) => x(i + 2) - x(i + 1));
    return steps.every((d) => d > 0) ? 'artýan' : steps.every((d) => d < 0) ? 'kemelýän' : 'monoton däl';
  }
  if (question.includes('predeli')) {
    const far = x(1e7);
    return options.reduce((best, option) => (Math.abs(read(option) - far) < Math.abs(read(best) - far) ? option : best));
  }
  const found = /^a = (\S+), ε = (\S+)\. /.exec(question);
  if (!found) throw new Error(`unknown question: ${question}`);
  const [a, epsilon] = [read(found[1] as string), read(found[2] as string)];
  let last = 0;
  for (let n = 1; n <= 1000; n++) if (Math.abs(x(n) - a) >= epsilon - 1e-12) last = n;
  return String(last);
}

test.beforeEach(async ({ page }) => {
  await page.goto('/#yzygiderlik');
});

test('opens with a task: five terms are drawn and nothing gives the answer away', async ({ page }) => {
  await expect(page.getByRole('button', { name: 'Ýumuş', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(formula(page)).toHaveAttribute('readonly', '');
  await expect(drawn(page)).toHaveCount(5);
  await expect(page.locator('.sequence-graph .n0')).toHaveCount(0);
  const isNeighbourhoodGiven = (await heading(page).textContent())?.includes('n₀') ?? false;
  await expect(page.locator('.sequence-graph .band')).toHaveCount(isNeighbourhoodGiven ? 1 : 0);
});

test('the right guess is confirmed, the other terms drawn, many tasks in a row', async ({ page }) => {
  for (let round = 0; round < 24; round++) {
    const question = (await heading(page).textContent()) ?? '';
    const answer = await rightAnswer(page, question);
    await choices(page).getByText(answer, { exact: true }).click();
    await expect(heading(page)).toHaveText(`Dogry, ${answer}!`);
    await expect(heading(page)).toBeFocused();
    expect(await drawn(page).count()).toBeGreaterThan(5);
    if (question.includes('n₀')) await expect(page.locator('.sequence-graph .n0 text')).toHaveText(`n₀ = ${answer}`);
    await page.getByRole('button', { name: 'Täze ýumuş' }).click();
    await expect(heading(page)).not.toHaveText(`Dogry, ${answer}!`);
    await expect(drawn(page)).toHaveCount(5);
  }
});

test('a wrong guess shows the answer and what was guessed', async ({ page }) => {
  const answer = await rightAnswer(page, (await heading(page).textContent()) ?? '');
  const texts = await choices(page).allTextContents();
  const wrong = texts.find((text) => text !== answer) ?? '';
  await choices(page).getByText(wrong, { exact: true }).click();
  await expect(heading(page)).toHaveText(`Nädogry. Dogry jogap: ${answer}`);
  await expect(page.getByText(`Seniň çaklamaň: ${wrong}.`)).toBeVisible();
});

test('free mode goes on from the task’s sequence; a new task comes back after', async ({ page }) => {
  const text = await formula(page).inputValue();
  await page.getByRole('button', { name: 'Erkin', exact: true }).click();
  const field = page.getByRole('textbox', { name: 'Yzygiderligiň umumy agzasy xₙ' });
  await expect(field).toHaveValue(text);
  await expect(field).not.toHaveAttribute('readonly');
  await page.getByRole('button', { name: 'Ýumuş', exact: true }).click();
  await expect(formula(page)).toHaveAttribute('readonly', '');
  await expect(choices(page).first()).toBeVisible();
});
