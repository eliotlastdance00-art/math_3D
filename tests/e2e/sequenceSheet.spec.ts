import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { inkAlone, notePaintedLetters, paintedLetters } from './sheetPicture';

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const task = (page: Page) => page.locator('[data-sheet="task"] svg');
const answer = (page: Page) => page.locator('[data-sheet="answer"] svg');
const examples = (page: Page) => page.getByRole('combobox', { name: 'Taýýar mysallar' });

async function freeWith(page: Page, example: string) {
  await page.goto('/#yzygiderlik');
  await page.evaluate(() => document.fonts.ready);
  await button(page, 'Erkin').click();
  await examples(page).selectOption(example);
}

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'light' });
});

test('the task sheet asks about the sequence and marks no term', async ({ page }) => {
  await freeWith(page, 'book');
  await expect(task(page)).toHaveAccessibleName(
    'Ýumuş Yzygiderlik: xₙ = 1 + 1/n. 1. Ilkinji 5 agzany hasapla we grafikde belle. 2. Predelini tap ýa-da ýokdugyny düşündir. ' +
      '3. Predeli bar bolsa, ε = 0,1 üçin iň kiçi n₀ sany tap. 4. Yzygiderlik monotonmy? Düşündir.',
  );
  await expect(task(page).locator('circle')).toHaveCount(0);
});

test('the answer gives the terms, the limit, n₀ and monotony', async ({ page }) => {
  await freeWith(page, 'book');
  await button(page, 'Jogaby görkez').click();
  await expect(answer(page)).toHaveAccessibleName(
    'Jogap Yzygiderlik: xₙ = 1 + 1/n. 1. x₁ = 2; x₂ = 1,5; x₃ ≈ 1,333; x₄ = 1,25; x₅ = 1,2. 2. Predeli: 1. ' +
      '3. n₀ = 10: n > 10 bolanda |xₙ − a| < 0,1. 4. n ≤ 1000 agzalarda yzygiderlik kemelýän.',
  );
  // Open points are the ten outside the neighbourhood.
  await expect(answer(page).locator('circle[fill="#ffffff"]')).toHaveCount(10);
  await examples(page).selectOption('jumps');
  await expect(answer(page)).toHaveAccessibleName(/2\. Predeli ýok, yzygiderlik dargaýan\. 3\. Predeli ýok, şonuň üçin n₀ hem ýok\. 4\. .*monoton däl\.$/);
});

test('of one’s own sequence it does not claim to know the limit', async ({ page }) => {
  await freeWith(page, 'book');
  await page.getByRole('textbox', { name: 'Yzygiderligiň umumy agzasy xₙ' }).fill('2 - 3/(n - 3)');
  await page.getByRole('textbox', { name: 'Barlanýan predel a' }).fill('2');
  await expect(task(page)).toHaveAccessibleName(/2\. a = 2, ε = 0,1 üçin iň kiçi n₀ sany tap\. 3\. Yzygiderlik monotonmy/);
  await button(page, 'Jogaby görkez').click();
  await expect(answer(page)).toHaveAccessibleName(/x₃: kesgitlenmedik; .*2\. n₀ = 33: /);
  await expect(answer(page)).not.toHaveAccessibleName(/Predeli/);
  await page.getByRole('textbox', { name: 'Barlanýan predel a' }).fill('5');
  await expect(answer(page)).not.toHaveAccessibleName(/n₀/);
});

test('in task mode the sheet holds the task’s sequence and does not show the answer', async ({ page }) => {
  await page.goto('/#yzygiderlik');
  const formula = await page.locator('main .formula-text').inputValue();
  const shown = formula.replace(/\^2/g, '²').replace(/\^n/g, 'ⁿ').replace('n pi', 'nπ').replace(/\*/g, '·').replace(/-/g, '−');
  expect(await task(page).getAttribute('aria-label')).toContain(`xₙ = ${shown}. 1. `);
  await expect(task(page)).not.toHaveAccessibleName(/Predeli:|Predeli ýok/);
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
      const isAnswer = file === 'yzygiderlik-jogap.png';
      if (isAnswer) await button(page, 'Jogaby görkez').click();
      const [download] = await Promise.all([page.waitForEvent('download'), button(page, name).click()]);
      expect(download.suggestedFilename()).toBe(file);
      const png = readFileSync(await download.path());
      const alone = await inkAlone(page, isAnswer ? answer(page) : task(page), png);
      expect(alone.length, `${file}, ink alone at: ${alone.slice(0, 40).join('; ')}`).toBeLessThan(10);
    }
    expect((await paintedLetters(page)).wrong).toBe('');
  });
});

test('in every language the longest texts stay on the paper', async ({ page }) => {
  await freeWith(page, 'ratio');
  const longest = page.getByRole('textbox', { name: 'Yzygiderligiň umumy agzasy xₙ' });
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
  // The longest a task can give.
  await longest.fill('(-6n^2 - 5n - 5)/(6n^2 + 5n + 5)');
  expect(await outside(task(page)), 'the longest formula').toEqual([]);
  for (const [code, showAnswer, showTask] of [
    ['TK', 'Jogaby görkez', 'Ýumşy görkez'],
    ['RU', 'Показать ответ', 'Показать задачу'],
    ['EN', 'Show the answer', 'Show the task'],
  ] as const) {
    await page.getByRole('button', { name: new RegExp(`^${code}`) }).click();
    for (const example of ['ratio', 'jumps', 'growing']) {
      await page.locator('main select').selectOption(example);
      expect(await outside(task(page)), `${code}, ${example}, task`).toEqual([]);
      await button(page, showAnswer).click();
      expect(await outside(answer(page)), `${code}, ${example}, answer`).toEqual([]);
      await button(page, showTask).click();
    }
  }
});
