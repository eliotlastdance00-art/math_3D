import { expect, test, type Page } from '@playwright/test';

const formula = (page: Page) => page.getByRole('textbox', { name: 'z = f(x, y) funksiýanyň formulasy' });
const examples = (page: Page) => page.getByRole('combobox', { name: 'Taýýar mysallar' });
const faces = (page: Page) => page.locator('.surface-scene polygon:not(.axes polygon)');
const picture = (page: Page) =>
  faces(page).evaluateAll((all) => all.slice(0, 40).map((face) => face.getAttribute('points')).join('|'));

test.beforeEach(async ({ page }) => {
  await page.goto('/#funksiya');
});

test('Funksiýa opens from the menu with the paraboloid', async ({ page }) => {
  await page.goto('/#kesik');
  await page.getByRole('navigation').getByRole('link', { name: 'Funksiýa' }).click();
  await expect(page).toHaveURL(/#funksiya$/);
  await expect(page).toHaveTitle('Funksiýa: iki üýtgeýänli funksiýanyň grafigi — Math 3D');
  await expect(formula(page)).toHaveValue('x^2 + y^2');
  await expect(examples(page)).toHaveValue('bowl');
  // 24 × 24 cells; only the corners of the bowl, wholly above the box, are left out.
  expect(await faces(page).count()).toBeGreaterThan(450);
  expect(await faces(page).count()).toBeLessThan(576);
});

test('an example and a typed formula both redraw the surface', async ({ page }) => {
  const bowl = await picture(page);
  await examples(page).selectOption({ label: 'Giperbolik paraboloid: x² − y²' });
  await expect(formula(page)).toHaveValue('x^2 - y^2');
  const saddle = await picture(page);
  expect(saddle).not.toBe(bowl);
  await formula(page).fill('x y');
  await expect(examples(page)).toHaveValue('own');
  expect(await picture(page)).not.toBe(saddle);
  await formula(page).fill('x^2+y^2');
  await expect(examples(page)).toHaveValue('bowl');
});

test('a formula that cannot be read is marked and changes nothing', async ({ page }) => {
  const before = await picture(page);
  for (const text of ['x + * y', 'z^2', 'sin(']) {
    await formula(page).fill(text);
    await expect(formula(page)).toHaveAttribute('aria-invalid', 'true');
    await expect(page.getByRole('alert')).toContainText('Formulany okap bolmady');
    expect(await picture(page)).toBe(before);
  }
  await formula(page).fill('x - y');
  await expect(page.getByRole('alert')).toHaveCount(0);
  // A picked example replaces the unreadable text.
  await formula(page).fill('x +');
  await examples(page).selectOption('hill');
  await expect(formula(page)).toHaveValue('e^(-x^2 - y^2)');
  await expect(formula(page)).toHaveAttribute('aria-invalid', 'false');
});

test('where the function is not defined no surface is drawn', async ({ page }) => {
  await formula(page).fill('x + y');
  await expect.poll(() => faces(page).count()).toBe(576);
  await formula(page).fill('1/x');
  await expect.poll(() => faces(page).count()).toBeLessThan(576);
  await formula(page).fill('sqrt(x)');
  // Only x ≥ 0: about half of the cells.
  await expect.poll(() => faces(page).count()).toBeLessThanOrEqual(300);
});

test('the picture turns with the arrow keys', async ({ page }) => {
  const before = await picture(page);
  await page.getByRole('group', { name: 'Suraty aýlamak: ok düwmelerini ulan' }).focus();
  await page.keyboard.press('ArrowLeft');
  expect(await picture(page)).not.toBe(before);
});
