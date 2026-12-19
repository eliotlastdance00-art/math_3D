import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { inkAlone, notePaintedLetters, paintedLetters } from './sheetPicture';

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const task = (page: Page) => page.locator('[data-sheet="task"] svg');
const answer = (page: Page) => page.locator('[data-sheet="answer"] svg');
const cut = (page: Page, name: string) => page.getByRole('group', { name: 'Kesik' }).getByRole('button', { name, exact: true });

/** Free mode with an example and the point A(1; 0,5). */
async function freeWith(page: Page, example: string) {
  await page.goto('/#funksiya');
  await page.evaluate(() => document.fonts.ready);
  await button(page, 'Erkin').click();
  await page.getByRole('combobox', { name: 'Taýýar mysallar' }).selectOption(example);
  await cut(page, 'y = y₀').click();
  await page.getByRole('slider', { name: 'x₀' }).fill('1');
  await page.getByRole('slider', { name: 'y₀' }).fill('0.5');
}

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'light' });
});

test('the task sheet carries the function, the levels and the point, not the answers', async ({ page }) => {
  await freeWith(page, 'bowl');
  await expect(task(page)).toHaveAccessibleName(
    /^Ýumuş Funksiýa: z = x² \+ y²\. 1\. f\(x, y\) = C dereje çyzyklaryny C = 1; 2; 3 üçin .*2\. A\(1; 0,5\) nokatda f′x we f′y .*3\. /,
  );
  await expect(task(page)).not.toHaveAccessibleName(/f′x = /);
  // The pupil draws the curves: the task has only the grid and the axes.
  expect(await task(page).locator('text', { hasText: /^C = / }).count()).toBe(0);
});

test('the answer gives the derivatives and the tangent plane, as in the book', async ({ page }) => {
  await freeWith(page, 'bowl');
  await button(page, 'Jogaby görkez').click();
  // x² + y² at (1; 0,5): z₀ = 1,25, f′x = 2, f′y = 1; z = 2x + y − 1,25.
  await expect(answer(page)).toHaveAccessibleName(
    /A\(1; 0,5; 1,25\) nokatda f′x = 2, f′y = 1\. 3\. z − 1,25 = 2\(x − 1\) \+ \(y − 0,5\), ýagny z = 2x \+ y − 1,25\.$/,
  );
  // Each closed level curve is named once.
  await expect(answer(page).locator('text', { hasText: /^C = / })).toHaveText(['C = 1', 'C = 2', 'C = 3']);
  await page.getByRole('combobox', { name: 'Taýýar mysallar' }).selectOption('book');
  await expect(answer(page)).toHaveAccessibleName(/f′x ≈ 0,959, f′y ≈ 0,878\./);
});

test('where the function is not defined at A only the levels are asked', async ({ page }) => {
  await freeWith(page, 'bowl');
  await page.getByRole('textbox', { name: 'z = f(x, y) funksiýanyň formulasy' }).fill('sqrt(x)');
  await page.getByRole('slider', { name: 'x₀' }).fill('-1');
  await expect(task(page)).toHaveAccessibleName(/dereje çyzyklaryny/);
  await expect(task(page)).not.toHaveAccessibleName(/hususy önümleri/);
});

test('in task mode the sheet holds the task function', async ({ page }) => {
  await page.goto('/#funksiya');
  const formula = await page.locator('main .formula-text').inputValue();
  const shown = formula.replace(/\^2/g, '²').replace(/-/g, '−');
  await expect(task(page)).toHaveAttribute('aria-label', new RegExp(`Funksiýa: z = ${shown.replace(/[+()^]/g, '\\$&')}\\.`));
});

test.describe('on a screen as sharp as the picture', () => {
  test.use({ deviceScaleFactor: 2.5 });

  test('saves the task and the answer as the pictures on the page', async ({ page }) => {
    await notePaintedLetters(page);
    await freeWith(page, 'waves');
    for (const [name, file] of [
      ['Ýumşy surat edip al', 'funksiya-yumus.png'],
      ['Jogaby surat edip al', 'funksiya-jogap.png'],
    ] as const) {
      if (file === 'funksiya-jogap.png') await button(page, 'Jogaby görkez').click();
      const [download] = await Promise.all([page.waitForEvent('download'), button(page, name).click()]);
      expect(download.suggestedFilename()).toBe(file);
      const png = readFileSync(await download.path());
      const alone = await inkAlone(page, file === 'funksiya-yumus.png' ? task(page) : answer(page), png);
      expect(alone.length, `${file}, ink alone at: ${alone.slice(0, 40).join('; ')}`).toBeLessThan(10);
    }
    const painted = await paintedLetters(page);
    expect(painted.letters).toContain('f′x');
    expect(painted.wrong).toBe('');
  });
});

test('in every language the longest texts stay on the paper', async ({ page }) => {
  // Rounded numbers: the longest plane equation.
  await freeWith(page, 'book');
  await page.getByRole('slider', { name: 'x₀' }).fill('-1.3');
  await page.getByRole('slider', { name: 'y₀' }).fill('-1.7');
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
