import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { inkAlone, notePaintedLetters, paintedLetters } from './sheetPicture';

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const task = (page: Page) => page.locator('[data-sheet="task"] svg');
const answer = (page: Page) => page.locator('[data-sheet="answer"] svg');
const examples = (page: Page) => page.getByRole('combobox', { name: 'Taýýar mysallar' });

/** Free mode with an example and ε = 0,1. */
async function freeWith(page: Page, example: string) {
  await page.goto('/#yzygiderlik');
  await page.evaluate(() => document.fonts.ready);
  await button(page, 'Erkin').click();
  await examples(page).selectOption(example);
  await button(page, 'ε = 0,1').click();
}

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'light' });
});

test('the task sheet carries the sequence, a and ε, not the answers', async ({ page }) => {
  await freeWith(page, 'book');
  await expect(task(page)).toHaveAccessibleName(
    /^Ýumuş Yzygiderlik: xₙ = 1 \+ 1\/n\. 1\. x₁, x₂, x₃, x₄, x₅ agzalary tap .* 2\. a = 1, ε = 0,1\. .* 3\. Yzygiderlik monotonmy\? Çäklimi\?$/,
  );
  // The pupil marks the terms: the task has only the grid, the axes and the band.
  await expect(task(page).locator('circle')).toHaveCount(0);
});

test('the answer gives the terms, the book’s n₀ = 10 and what the terms show', async ({ page }) => {
  await freeWith(page, 'book');
  await button(page, 'Jogaby görkez').click();
  await expect(answer(page)).toHaveAccessibleName(
    /1\. x₁ = 2; x₂ = 1,5; x₃ ≈ 1,333; x₄ = 1,25; x₅ = 1,2\. 2\. n₀ = 10: n > 10 bolanda .* 3\. n ≤ 1000 agzalarda yzygiderlik kemelýän, /,
  );
  // The first 12 terms, the first ten outside the band, and n₀ marked between 10 and 11.
  await expect(answer(page).locator('circle')).toHaveCount(12);
  await expect(answer(page).locator('circle[fill="#ffffff"]')).toHaveCount(10);
  await expect(answer(page).locator('text', { hasText: /^n₀ = / })).toHaveText('n₀ = 10');
});

test('a term that is not defined is left out, and a sequence that does not settle is answered so', async ({ page }) => {
  await freeWith(page, 'book');
  await page.getByRole('textbox', { name: 'Yzygiderligiň umumy agzasy xₙ' }).fill('1/(n - 3)');
  await button(page, 'Jogaby görkez').click();
  await expect(answer(page)).toHaveAccessibleName(/x₂ = -1; x₃ —; x₄ = 1;/);
  await expect(answer(page).locator('circle')).toHaveCount(11);
  await examples(page).selectOption('cosine');
  await expect(answer(page)).toHaveAccessibleName(/2\. n ≤ 1000 aralygynda etrapdan çykýan agzalar gutarmaýar/);
  await expect(answer(page).locator('text', { hasText: /^n₀ = / })).toHaveCount(0);
});

test('in task mode the sheet holds the task sequence', async ({ page }) => {
  await page.goto('/#yzygiderlik');
  const formula = await page.locator('main .formula-text').inputValue();
  const shown = formula.replace(/\^2/g, '²').replace(/\^n/g, 'ⁿ').replace(/\bpi\b/g, 'π').replace(/-/g, '−');
  await expect(task(page)).toHaveAttribute('aria-label', new RegExp(`Yzygiderlik: xₙ = ${shown.replace(/[+()^/]/g, '\\$&')}\\.`));
});

test.describe('on a screen as sharp as the picture', () => {
  test.use({ deviceScaleFactor: 2.5 });

  test('saves the task and the answer as the pictures on the page', async ({ page }) => {
    await notePaintedLetters(page);
    await freeWith(page, 'ratio');
    for (const [name, file] of [
      ['Ýumşy surat edip al', 'yzygiderlik-yumus.png'],
      ['Jogaby surat edip al', 'yzygiderlik-jogap.png'],
    ] as const) {
      if (file === 'yzygiderlik-jogap.png') await button(page, 'Jogaby görkez').click();
      const [download] = await Promise.all([page.waitForEvent('download'), button(page, name).click()]);
      expect(download.suggestedFilename()).toBe(file);
      const png = readFileSync(await download.path());
      const alone = await inkAlone(page, file === 'yzygiderlik-yumus.png' ? task(page) : answer(page), png);
      expect(alone.length, `${file}, ink alone at: ${alone.slice(0, 40).join('; ')}`).toBeLessThan(10);
    }
    const painted = await paintedLetters(page);
    expect(painted.wrong).toBe('');
  });
});

test('in every language the longest texts stay on the paper', async ({ page }) => {
  // The longest formula and limit, with a sequence that does not settle.
  await freeWith(page, 'ratio');
  await page.getByRole('textbox', { name: 'Barlanýan predel a' }).fill('7/9');
  const outside = (sheet: ReturnType<typeof task>) =>
    sheet.evaluate((svg) => {
      const box = svg.getBoundingClientRect();
      const unit = box.width / 800;
      return [...svg.querySelectorAll('text')]
        .filter((text) => {
          const r = text.getBoundingClientRect();
          return r.left < box.left + 8 * unit || r.right > box.right - 8 * unit || r.bottom > box.bottom - 6 * unit;
        })
        .map((text) => text.textContent);
    });
  for (const [code, showAnswer, showTask] of [
    ['TK', 'Jogaby görkez', 'Ýumşy görkez'],
    ['RU', 'Показать ответ', 'Показать задачу'],
    ['EN', 'Show the answer', 'Show the task'],
  ] as const) {
    await page.getByRole('button', { name: new RegExp(`^${code}`) }).click();
    expect(await outside(task(page)), `${code}, task`).toEqual([]);
    await button(page, showAnswer).click();
    expect(await outside(answer(page)), `${code}, answer`).toEqual([]);
    await button(page, showTask).click();
  }
});
