import { expect, test, type Page } from '@playwright/test';

const entry = (page: Page, row: number, column: number) =>
  page.getByRole('textbox', { name: `${row}-nji setir, ${column}-nji sütün` });
/** Where the arrow of i, j or k ends on the screen. */
const tip = async (page: Page, index: number) =>
  page.locator('.arrows line').nth(index).evaluate((line) => [line.getAttribute('x2'), line.getAttribute('y2')].map(Number));
const faceFills = (page: Page) =>
  page.locator('.cube polygon').evaluateAll((faces) => faces.map((face) => face.getAttribute('fill') ?? ''));

/** Free mode with the stretch along x: diag(2, 1, 1). */
test.beforeEach(async ({ page }) => {
  await page.goto('/#matrisa');
  // Positions are compared below: the font must not swap in between.
  await page.evaluate(() => document.fonts.ready);
  await page.getByRole('button', { name: 'Erkin' }).click();
  const values = ['2', '0', '0', '0', '1', '0', '0', '0', '1'];
  for (let i = 0; i < 9; i++) await entry(page, Math.floor(i / 3) + 1, (i % 3) + 1).fill(values[i] ?? '');
  await entry(page, 3, 3).blur();
  await expect(entry(page, 1, 1)).toHaveValue('2');
});

test('a typed number moves its arrow and the cube at once', async ({ page }) => {
  await page.getByRole('slider').fill('30');
  const before = await tip(page, 1);
  await entry(page, 1, 2).fill('1,5');
  expect(await tip(page, 1)).not.toEqual(before);
  // Free mode: the result is shown whole, not part of the way.
  await expect(page.getByRole('slider')).toHaveValue('100');
  await entry(page, 1, 2).blur();
  await expect(entry(page, 1, 2)).toHaveValue('1,5');
});

test('a number that is not allowed is marked and changes nothing', async ({ page }) => {
  const before = await tip(page, 0);
  for (const text of ['11', '0,3', 'abc']) {
    await entry(page, 1, 1).fill(text);
    await expect(entry(page, 1, 1)).toHaveAttribute('aria-invalid', 'true');
    await expect(page.getByRole('alert')).toHaveText('−10-dan 10-a çenli san ýaz, ädimi 0,5.');
    expect(await tip(page, 0)).toEqual(before);
  }
  await entry(page, 1, 1).blur();
  await expect(entry(page, 1, 1)).toHaveValue('2');
  await expect(page.getByRole('alert')).toHaveCount(0);
});

test('the arrow keys step a number by 0.5', async ({ page }) => {
  await entry(page, 2, 2).focus();
  await page.keyboard.press('ArrowUp');
  await expect(entry(page, 2, 2)).toHaveValue('1,5');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await expect(entry(page, 2, 2)).toHaveValue('0,5');
});

test('a mirror shows the inside of the cube, a zero determinant shows it flat', async ({ page }) => {
  expect((await faceFills(page)).every((fill) => fill.includes('--solid-high'))).toBe(true);
  await entry(page, 1, 1).fill('-1');
  const mirrored = await faceFills(page);
  expect(mirrored.length).toBe(3);
  expect(mirrored.every((fill) => fill.includes('--cut'))).toBe(true);
  await entry(page, 1, 1).fill('0');
  await expect(page.locator('.cube polygon')).toHaveCount(6);
  await expect(page.locator('.cube polygon').first()).toHaveAttribute('fill-opacity', '0.35');
});

test('the slider goes back to the first cube, and the button plays the change', async ({ page }) => {
  const end = await tip(page, 0);
  await page.getByRole('slider').fill('0');
  const start = await tip(page, 0);
  expect(start).not.toEqual(end);
  await page.getByRole('button', { name: 'Geçişi görkez' }).click();
  await expect.poll(() => tip(page, 0)).toEqual(end);
  await expect(page.getByRole('slider')).toHaveValue('100');
});

test('people who asked for less motion get the end at once', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.getByRole('slider').fill('0');
  await page.getByRole('button', { name: 'Geçişi görkez' }).click();
  await expect(page.getByRole('slider')).toHaveValue('100');
});

test('the picture turns with the arrow keys', async ({ page }) => {
  const before = await tip(page, 0);
  await page.getByRole('group', { name: 'Suraty aýlamak: ok düwmelerini ulan' }).focus();
  await page.keyboard.press('ArrowLeft');
  expect(await tip(page, 0)).not.toEqual(before);
});

test('a ready-made example sets the matrix, plays its change and says what det A does', async ({ page }) => {
  const picker = page.getByRole('combobox', { name: 'Taýýar mysallar' });
  await expect(picker).toHaveValue('stretch');
  await expect(page.locator('.readout')).toHaveText('det A = 2, şonuň üçin göwrüm |det A| = 2 esse üýtgeýär.');

  await picker.selectOption({ label: 'xy tekizligine proýeksiýa' });
  await expect(entry(page, 3, 3)).toHaveValue('0');
  await expect(page.locator('.readout')).toHaveText('det A = 0: kub ýasy bolýar, göwrümi galmaýar.');
  await expect(page.getByRole('slider')).toHaveValue('100');
  await expect(page.locator('.cube polygon').first()).toHaveAttribute('fill-opacity', '0.35');

  await picker.selectOption({ label: 'xy tekizligine görä aýna şekili' });
  await expect(page.locator('.readout')).toContainText('det A = −1, şonuň üçin göwrüm üýtgemeýär.');
  await expect(page.locator('.readout')).toContainText('aýna şekili ýaly öwrülýär');
});

test('typing your own numbers leaves the examples', async ({ page }) => {
  await entry(page, 3, 3).fill('0,5');
  await expect(page.getByRole('combobox', { name: 'Taýýar mysallar' })).toHaveValue('own');
  await expect(page.getByRole('option', { name: 'Öz matrisam' })).toBeAttached();
  await expect(page.locator('.readout')).toHaveText('det A = 1, şonuň üçin göwrüm üýtgemeýär.');
  await entry(page, 2, 2).fill('0,5');
  await expect(page.locator('.readout')).toHaveText('det A = 0,5, şonuň üçin göwrüm |det A| = 0,5 esse üýtgeýär.');
  await entry(page, 1, 1).fill('0,5');
  // 0.125 must not be rounded away.
  await expect(page.locator('.readout')).toHaveText('det A = 0,125, şonuň üçin göwrüm |det A| = 0,125 esse üýtgeýär.');
});
