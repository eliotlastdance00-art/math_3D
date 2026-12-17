import { expect, test, type Page } from '@playwright/test';
import { open, placeOf, redShare } from './stage';

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const field = (page: Page, name: string) => page.getByRole('spinbutton', { name });
const letters = (page: Page) => page.locator('.letters text');
const question = 'Kesik näçeburçluk bolar?';

test('a typed size changes the solid, the drawing and the points', async ({ page }) => {
  await open(page);
  await expect(letters(page)).toHaveText('a = 6');
  await field(page, 'Gapyrgasy').fill('10');
  await expect(letters(page)).toHaveText('a = 10');
  expect(await placeOf(page, 'Q')).toBe('BB₁ gapyrga, B depeden 5 sm');
  await button(page, 'altyburçluk').click();
  // Side 5√2 ≈ 7,1; area 75√3 ≈ 129,9.
  await expect(page.getByText('Meýdany ≈ 129,9 sm²')).toBeVisible();
});

test('a wrong size changes nothing and says what is allowed', async ({ page }) => {
  await open(page);
  const hint = page.getByText('Ölçeg 2-den 20 sm çenli bitin san bolmaly.');
  const edge = field(page, 'Gapyrgasy');
  for (const wrong of ['', '1', '21', '2.5', '-3', '1e1']) {
    await edge.fill(wrong);
    await expect(hint, wrong).toBeVisible();
    await expect(edge).toHaveAttribute('aria-invalid', 'true');
    await expect(letters(page)).toHaveText('a = 6');
  }
  await edge.blur();
  await expect(hint).toBeHidden();
  await expect(edge).toHaveValue('6');
});

test('12 can be typed digit by digit', async ({ page }) => {
  await open(page);
  await field(page, 'Gapyrgasy').click();
  await page.keyboard.type('12');
  await expect(field(page, 'Gapyrgasy')).toHaveValue('12');
  await expect(letters(page)).toHaveText('a = 12');
});

test('a size changed after the cut changes the answer, not the guess', async ({ page }) => {
  await open(page);
  await button(page, 'Parallelepiped').click();
  await button(page, 'üçburçluk').click();
  await expect(page.getByRole('heading', { level: 2 })).toHaveText(/^Ýok/);
  const area = await page.locator('figcaption strong').textContent();
  await field(page, 'Beýikligi').fill('9');
  await expect(page.getByRole('heading', { level: 2 })).toHaveText(/^Indi kesik /);
  await expect(page.getByText('Seniň çaklamaň')).toBeHidden();
  await expect(page.locator('figcaption strong')).not.toHaveText(area ?? '');
});

test('each solid has its own sizes', async ({ page }) => {
  await open(page);
  const sizes = {
    Parallelepiped: ['a = 8', 'b = 5', 'c = 4'],
    Prizma: ['a = 6', 'h = 6'],
    Piramida: ['a = 6', 'h = 6'],
    Tetraedr: ['a = 7'],
    Kub: ['a = 6'],
  };
  for (const [name, texts] of Object.entries(sizes)) {
    await button(page, name).click();
    await expect(letters(page)).toHaveText(texts);
    await expect(page.getByRole('spinbutton')).toHaveCount(texts.length);
  }
});

test('new tasks give other shapes, on the same solid', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'light' });
  await open(page);
  await field(page, 'Gapyrgasy').fill('8');
  const heading = page.getByRole('heading', { level: 2 });
  const seen = new Set<string>();
  // With four equally likely shapes, the chance to see fewer than three in 30 tasks is below 1e-8.
  for (let i = 0; i < 30; i++) {
    await button(page, 'üçburçluk').click();
    const [shape] = /\S+burçluk/.exec((await heading.textContent()) ?? '') ?? [''];
    seen.add(shape);
    await button(page, 'Täze ýumuş').click();
    await expect(heading).toHaveText(question);
    await expect(letters(page)).toHaveText('a = 8');
  }
  expect(seen.size).toBeGreaterThanOrEqual(3);
  await expect.poll(() => redShare(page)).toBe(0);
});

test('the letters go away while the pieces are apart', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page);
  await button(page, 'altyburçluk').click();
  await expect(letters(page)).toHaveCount(0);
  await button(page, 'Bölekleri birleşdir').click();
  await expect(letters(page)).toHaveText('a = 6');
});

test('three sizes stand in one row on a 360 px phone', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await open(page);
  for (const code of ['TK', 'RU', 'EN']) {
    await page.getByRole('button', { name: new RegExp(`^${code}`) }).click();
    await page.locator('.solids button').nth(1).click();
    const tops = await page
      .locator('.sizes input')
      .evaluateAll((all) => all.map((input) => Math.round(input.getBoundingClientRect().top)));
    expect(new Set(tops).size, code).toBe(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), code).toBe(360);
  }
});
