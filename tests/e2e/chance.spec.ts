import { expect, test, type Page } from '@playwright/test';

const event = (page: Page) => page.getByRole('combobox', { name: 'A waka' });
const value = (page: Page) => page.locator('.chance-value');
const dice = (page: Page, count: number) => page.getByRole('button', { name: `${count} kubjagaz`, exact: true });
const inside = (page: Page) => page.locator('.outcome-scene g.inside');
const outside = (page: Page) => page.locator('.outcome-scene g.outside');

test.beforeEach(async ({ page }) => {
  await page.goto('/#ahtimallyk');
});

test('opens from the menu on three dice with the sum 10', async ({ page }) => {
  await page.goto('/#kesik');
  await page.getByRole('navigation').getByRole('link', { name: 'Ähtimallyk' }).click();
  await expect(page).toHaveURL(/#ahtimallyk$/);
  await expect(page).toHaveTitle('Ähtimallyk: ähli netijeleri gör we sana — Math 3D');
  await expect(value(page)).toHaveText('P(A) = m/n = 27/216 = 0,125');
});

test('the red cubes are as many as m, and all the cubes as many as n', async ({ page }) => {
  for (const [count, kind, m, n] of [
    [3, 'sum', 27, 216],
    [3, 'six', 91, 216],
    [3, 'same', 6, 216],
    [3, 'even', 27, 216],
    [2, 'sum', 6, 36],
    [2, 'six', 11, 36],
    [1, 'sum', 1, 6],
    [1, 'even', 3, 6],
  ] as const) {
    await dice(page, count).click();
    await event(page).selectOption(kind);
    await expect(inside(page), `${count} ${kind}`).toHaveCount(m);
    await expect(outside(page), `${count} ${kind}`).toHaveCount(n - m);
    await expect(value(page)).toContainText(`${m}/${n}`);
  }
});

test('the sum is moved from the keyboard: 9 has fewer outcomes than 10', async ({ page }) => {
  await page.getByRole('slider', { name: 'a + b + c' }).focus();
  await page.keyboard.press('ArrowLeft');
  await expect(value(page)).toHaveText('P(A) = m/n = 25/216 ≈ 0,116');
  await expect(inside(page)).toHaveCount(25);
});

test('an event that one die does not have gives way to its number', async ({ page }) => {
  await event(page).selectOption('six');
  await dice(page, 1).click();
  await expect(event(page)).toHaveValue('sum');
  await expect(event(page).getByRole('option')).toHaveText(['Berlen san düşýär', 'Jübüt san düşýär']);
  await expect(value(page)).toHaveText('P(A) = m/n = 1/6 ≈ 0,167');
});

test('the picture turns by dragging and with the arrow keys', async ({ page }) => {
  const first = inside(page).first().locator('polygon').first();
  const before = await first.getAttribute('points');
  const stage = page.getByRole('group', { name: 'Suraty aýlamak: ok düwmelerini ulan' });
  await stage.focus();
  await page.keyboard.press('ArrowRight');
  const turned = await first.getAttribute('points');
  expect(turned).not.toBe(before);
  const box = (await stage.boundingBox())!;
  await page.mouse.move(box.x + 100, box.y + 100);
  await page.mouse.down();
  await page.mouse.move(box.x + 160, box.y + 130);
  await page.mouse.up();
  expect(await first.getAttribute('points')).not.toBe(turned);
});
