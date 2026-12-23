import { readFileSync } from 'node:fs';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { inkAlone, notePaintedLetters, paintedLetters } from './sheetPicture';

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const task = (page: Page) => page.locator('[data-sheet="task"] svg');
const answer = (page: Page) => page.locator('[data-sheet="answer"] svg');
const entry = (page: Page, i: number) => page.locator('main input.entry').nth(i);

/** Free mode with a matrix: a shear and a mirror, det = -2. */
async function freeWith(page: Page, values: readonly string[]) {
  await page.goto('/#matrisa');
  await page.evaluate(() => document.fonts.ready);
  await button(page, 'Erkin').click();
  for (let i = 0; i < 9; i++) await entry(page, i).fill(values[i] ?? '');
  await entry(page, 8).blur();
}
const MIRRORED = ['1', '0', '1', '0', '2', '0', '0', '0', '-1'];

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'light' });
});

test('the task sheet carries the matrix on the screen and the four questions', async ({ page }) => {
  await freeWith(page, MIRRORED);
  const sheet = page.getByRole('img', { name: /^Ýumuş / });
  await expect(sheet).toHaveAccessibleName(/A-nyň setirleri: \(1; 0; 1\), \(0; 2; 0\), \(0; 0; −1\)\./);
  await expect(sheet).toHaveAccessibleName(/1\. det A-ny hasapla\. .*4\. A·i, A·j, A·k-ny tap/);
  // The questions do not give the answer away.
  await expect(sheet).not.toHaveAccessibleName(/det A = /);
  await entry(page, 4).fill('3');
  await expect(sheet).toHaveAccessibleName(/\(0; 3; 0\)/);
});

test('in task mode the sheet holds the task matrix', async ({ page }) => {
  await page.goto('/#matrisa');
  await expect(page.locator('main input.entry')).toHaveCount(9);
  const rows = await page.locator('main input.entry').evaluateAll((inputs) =>
    [0, 1, 2].map((r) => `(${inputs.slice(r * 3, r * 3 + 3).map((i) => (i as HTMLInputElement).value).join('; ')})`),
  );
  await expect(task(page)).toHaveAttribute('aria-label', new RegExp(`setirleri: ${rows.join(', ').replace(/[()]/g, '\\$&')}\\.`));
});

test('the answer answers each question, for each kind of matrix', async ({ page }) => {
  await freeWith(page, MIRRORED);
  await expect(answer(page)).toHaveCount(0);
  const tips = (sheet: Locator) => sheet.locator('line[stroke-width="3"]').evaluateAll((all) => all.map((l) => l.getAttribute('x2')));
  const unit = await tips(task(page));
  await button(page, 'Jogaby görkez').click();
  // The answer draws the arrows where the matrix takes them, the task where they start.
  expect(await tips(answer(page))).not.toEqual(unit);
  await expect(answer(page)).toHaveAccessibleName(
    /1\. det A = −2\. 2\. Göwrüm \|det A\| = 2 esse üýtgeýär\. 3\. Ýasy bolmaýar\. det A < 0.* A·i = \(1; 0; 0\) A·j = \(0; 2; 0\) A·k = \(1; 0; −1\)$/,
  );
  const picker = page.getByRole('combobox', { name: 'Taýýar mysallar' });
  await picker.selectOption({ label: 'xy tekizligine proýeksiýa' });
  await expect(answer(page)).toHaveAccessibleName(/det A = 0\. 2\. Göwrüm galmaýar: det A = 0\. 3\. Kub ýasy bolýar\./);
  await picker.selectOption({ label: 'x oky boýunça 2 esse süýndürmek' });
  await expect(answer(page)).toHaveAccessibleName(/det A = 2\. .*3\. Ýasy hem bolmaýar, aýna şekili ýaly hem öwrülmeýär/);
});

test('the paper picture turns with the screen picture', async ({ page }) => {
  await freeWith(page, MIRRORED);
  const lines = () => task(page).locator('line').evaluateAll((all) => all.map((l) => l.getAttribute('x2')).join());
  const before = await lines();
  await page.getByRole('application', { name: 'Suraty aýlamak: ok düwmelerini ulan' }).or(page.locator('.canvas .controls')).first().focus();
  await page.keyboard.press('ArrowRight');
  await expect.poll(lines).not.toBe(before);
});

test('the link leads to the sheet and keeps Matrisa open', async ({ page }) => {
  await page.goto('/#matrisa');
  await page.getByRole('link', { name: 'Mugallym üçin: ýumuş kagyzy' }).click();
  await expect(task(page)).toBeInViewport();
  await expect(page).toHaveURL(/#matrisa$/);
  await expect(page.locator('.lab-page')).toHaveCount(1);
});

test('prints the sheet alone, on one A4 page', async ({ page }) => {
  await page.addInitScript(() => Object.assign(window, { print: () => {} }));
  await freeWith(page, MIRRORED);
  // Before any media is set: once 'screen' is forced, the PDF is made with the screen's styles.
  const pdf = (await page.pdf({ preferCSSPageSize: true })).toString('latin1');
  expect(pdf.match(/\/Type\s*\/Page\b/g)).toHaveLength(1);
  await page.emulateMedia({ media: 'print' });
  expect(await task(page).isVisible()).toBe(true);
  expect(await page.locator('.home').isVisible()).toBe(false);
  expect(await page.locator('button:visible').count()).toBe(0);
});

test.describe('on a screen as sharp as the picture', () => {
  test.use({ deviceScaleFactor: 2.5 });

  test('saves the task and the answer as the pictures on the page', async ({ page }) => {
    await notePaintedLetters(page);
    await freeWith(page, MIRRORED);
    for (const [name, file] of [
      ['Ýumşy surat edip al', 'matrisa-yumus.png'],
      ['Jogaby surat edip al', 'matrisa-jogap.png'],
    ] as const) {
      if (file === 'matrisa-jogap.png') await button(page, 'Jogaby görkez').click();
      const [download] = await Promise.all([page.waitForEvent('download'), button(page, name).click()]);
      expect(download.suggestedFilename()).toBe(file);
      const png = readFileSync(await download.path());
      expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([2000, 1400]);
      const alone = await inkAlone(page, file === 'matrisa-yumus.png' ? task(page) : answer(page), png);
      expect(alone.length, `${file}, ink alone at: ${alone.slice(0, 40).join('; ')}`).toBeLessThan(10);
    }
    const painted = await paintedLetters(page);
    expect(painted.letters).toContain('A·k');
    expect(painted.wrong).toBe('');
  });
});

test('in every language the longest texts and numbers stay on the paper', async ({ page }) => {
  // Long entries and a mirror: the longest answer sentence and the widest numbers.
  await freeWith(page, ['-9,5', '-8,5', '-7,5', '6,5', '-9,5', '5,5', '-4,5', '3,5', '-9,5']);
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
    await expect(answer(page)).toHaveAccessibleName(/−9,5|−9\.5/);
    expect(await outside(answer(page)), `${code}, answer`).toEqual([]);
    await button(page, showTask).click();
  }
});
