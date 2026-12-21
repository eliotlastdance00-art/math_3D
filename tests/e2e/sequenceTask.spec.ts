import { expect, test, type Page } from '@playwright/test';

/**
 * The right answer, worked out here from the formula's text, apart from the app: each kind of
 * sequence the tasks use is read by its shape, as a pupil would read it.
 */
interface Known {
  limit: string | null;
  trend: 'artýan' | 'kemelýän' | 'monoton däl';
  /** For a + k/n: |k|, for n₀ = |k|/ε. */
  k?: number;
}

const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
/** "5/6", "−1/4", "2", as the page writes it. */
const shown = (p: number, q: number) => {
  const d = gcd(p, q) * Math.sign(q);
  const [top, bottom] = [p / d + 0, q / d];
  const size = bottom === 1 ? String(Math.abs(top)) : `${Math.abs(top)}/${bottom}`;
  return top < 0 ? `−${size}` : size;
};
const lead = (polynomial: string) => {
  const found = /^(-?)(\d*)n/.exec(polynomial.trim());
  if (!found) throw new Error(`no leading term in ${polynomial}`);
  return (found[1] === '-' ? -1 : 1) * (found[2] ? Number(found[2]) : 1);
};
const degree = (polynomial: string) => (polynomial.includes('n^2') ? 2 : 1);

function known(formula: string): Known {
  let found: RegExpExecArray | null;
  if ((found = /^(?:(-?\d+) ([+-]) )?(-?)(\d+)\/n$/.exec(formula))) {
    const a = Number(found[1] ?? 0);
    const negative = found[2] === '-' || found[3] === '-';
    return { limit: shown(a, 1), trend: negative ? 'artýan' : 'kemelýän', k: Number(found[4]) };
  }
  if ((found = /^\((.+)\)\/\((.+)\)$/.exec(formula))) {
    const [top, bottom] = [found[1] ?? '', found[2] ?? ''];
    if (degree(top) < degree(bottom)) return { limit: '0', trend: 'monoton däl' };
    if (degree(top) > degree(bottom)) return { limit: null, trend: 'monoton däl' };
    return { limit: shown(lead(top), lead(bottom)), trend: 'monoton däl' };
  }
  if ((found = /^\(?(-?\d+)(?:\/(\d+))?\)?\^n$/.exec(formula))) {
    const q = Number(found[1]) / Number(found[2] ?? 1);
    const trend = q < 0 ? 'monoton däl' : q < 1 ? 'kemelýän' : 'artýan';
    return { limit: Math.abs(q) < 1 ? '0' : null, trend };
  }
  if (/^\d*\(-1\)\^n \/ n$/.test(formula)) return { limit: '0', trend: 'monoton däl' };
  if (['(-1)^n', 'cos(n pi)', '1 + (-1)^n', '2(-1)^n'].includes(formula)) return { limit: null, trend: 'monoton däl' };
  if ((found = /^(-?)(\d*)n(?: [+-] \d+)?$/.exec(formula))) return { limit: null, trend: found[1] === '-' ? 'kemelýän' : 'artýan' };
  throw new Error(`a sequence of an unknown kind: ${formula}`);
}

const heading = (page: Page) => page.locator('main').getByRole('heading', { level: 2 });
const choices = (page: Page) => page.getByRole('group', { name: 'Meniň çaklamam:' }).getByRole('button');

async function rightAnswer(page: Page): Promise<string> {
  const question = (await heading(page).textContent()) ?? '';
  const facts = known(await page.locator('main .formula-text').inputValue());
  if (question === 'Bu yzygiderlik ýygnanýarmy?') return facts.limit === null ? 'dargaýan' : 'ýygnanýan';
  if (question === 'Bu yzygiderligiň predeli näçä deň?') return facts.limit ?? '';
  if (question === 'Bu yzygiderlik monotonmy?') return facts.trend;
  const epsilon = /ε = ([\d,]+) üçin/.exec(question)?.[1];
  if (!epsilon || facts.k === undefined) throw new Error(`unknown question: ${question}`);
  return String(Math.round(facts.k / Number(epsilon.replace(',', '.'))));
}

test.beforeEach(async ({ page }) => {
  await page.goto('/#yzygiderlik');
});

test('opens with a task: the formula is given and no term gives the answer away', async ({ page }) => {
  await expect(page.getByRole('button', { name: 'Ýumuş', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('main .formula-text')).toHaveAttribute('readonly', '');
  await expect(page.locator('.sequence-graph circle')).toHaveCount(0);
  await expect(page.locator('.sequence-graph .band')).toHaveCount(0);
  expect(await choices(page).count()).toBeGreaterThanOrEqual(2);
});

test('the right guess is confirmed, the terms drawn and explained, many tasks in a row', async ({ page }) => {
  for (let round = 0; round < 16; round++) {
    const question = (await heading(page).textContent()) ?? '';
    const answer = await rightAnswer(page);
    await choices(page).getByText(answer, { exact: true }).click();
    await expect(heading(page)).toHaveText(`Dogry, ${answer}!`);
    await expect(heading(page)).toBeFocused();
    // The terms are drawn now, with the sentences that say why.
    expect(await page.locator('.sequence-graph circle').count()).toBeGreaterThanOrEqual(40);
    expect(await page.locator('.panel .readout').count()).toBeGreaterThanOrEqual(1);
    if (question.includes('n₀')) await expect(page.locator('.sequence-graph .n0 text')).toHaveText(`n₀ = ${answer}`);
    await page.getByRole('button', { name: 'Täze ýumuş' }).click();
    await expect(heading(page)).not.toHaveText(question);
  }
});

test('a wrong guess shows the answer and what was guessed', async ({ page }) => {
  const answer = await rightAnswer(page);
  const wrong = choices(page).filter({ hasNotText: new RegExp(`^${answer.replace(/[/]/g, '\\/')}$`) }).first();
  const guessed = (await wrong.textContent()) ?? '';
  await wrong.click();
  await expect(heading(page)).toHaveText(`Ýok, jogaby: ${answer}`);
  await expect(page.getByText(`Seniň çaklamaň: ${guessed}.`)).toBeVisible();
});

test('free mode goes on from the task’s sequence', async ({ page }) => {
  const formula = await page.locator('main .formula-text').inputValue();
  await page.getByRole('button', { name: 'Erkin', exact: true }).click();
  await expect(page.getByRole('textbox', { name: 'Yzygiderligiň umumy agzasy xₙ' })).toHaveValue(formula);
  expect(await page.locator('.sequence-graph circle').count()).toBeGreaterThanOrEqual(40);
});

test('can be solved from the keyboard alone', async ({ page }) => {
  await page.locator('.choices button').first().focus();
  await page.keyboard.press('Enter');
  await expect(heading(page)).toBeFocused();
  await expect(heading(page)).toHaveText(/^(Dogry|Ýok)/);
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Täze ýumuş' })).toBeFocused();
});
