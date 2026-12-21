import { expect, test, type Page } from '@playwright/test';

const event = (page: Page) => page.getByRole('combobox', { name: 'A waka' });
const value = (page: Page) => page.locator('.chance-value').first();
const dice = (page: Page, count: number) => page.getByRole('button', { name: `${count} kubjagaz`, exact: true });
const inside = (page: Page) => page.locator('.outcome-scene g.inside');
const outside = (page: Page) => page.locator('.outcome-scene g.outside');

const openFree = (page: Page) => page.getByRole('button', { name: 'Erkin', exact: true }).click();

/** Free mode goes on from the first task: three dice, the sum 10. */
test.beforeEach(async ({ page }) => {
  await page.goto('/#ahtimallyk');
  await openFree(page);
});

test('opens from the menu on three dice with the sum 10', async ({ page }) => {
  await page.goto('/#kesik');
  await page.getByRole('navigation').getByRole('link', { name: 'Ähtimallyk' }).click();
  await expect(page).toHaveURL(/#ahtimallyk$/);
  await expect(page).toHaveTitle('Ähtimallyk: ähli netijeleri gör we sana — Math 3D');
  await openFree(page);
  await expect(value(page)).toHaveText('P(A) = m/n = 27/216 = 0,125');
});

test('the red cubes are as many as m, and all the cubes as many as n', async ({ page }) => {
  for (const [count, kind, m, n] of [
    [3, 'sum', 27, 216],
    [3, 'any', 91, 216],
    [3, 'same', 6, 216],
    [3, 'even', 27, 216],
    [2, 'sum', 6, 36],
    [2, 'any', 11, 36],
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
  await event(page).selectOption('any');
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

const coin = (page: Page) => page.getByRole('button', { name: 'Teňňe', exact: true });
const thrown = (page: Page) => page.locator('.experiment .chance-value');
const throwTimes = (page: Page, times: number) => page.getByRole('button', { name: `${times} gezek`, exact: true });

test('three coins make eight outcomes, and one head comes in three of them', async ({ page }) => {
  await coin(page).click();
  await expect(value(page)).toHaveText('P(A) = m/n = 3/8 = 0,375');
  await expect(inside(page)).toHaveCount(3);
  await expect(outside(page)).toHaveCount(5);
  await expect(page.locator('main')).toContainText(/Wakanyň netijeleri: \(Ş;\sŞ;\sS\), \(Ş;\sS;\sŞ\), \(S;\sŞ;\sŞ\)\./);
  await event(page).selectOption('any');
  await expect(value(page)).toHaveText('P(A) = m/n = 7/8 = 0,875');
});

test('one coin has one outcome in the event, and nothing about order', async ({ page }) => {
  await coin(page).click();
  await page.getByRole('button', { name: '1 teňňe', exact: true }).click();
  await expect(value(page)).toHaveText('P(A) = m/n = 1/2 = 0,5');
  await expect(page.locator('main')).toContainText('Wakanyň netijeleri: S.');
  await expect(page.locator('main')).not.toContainText('Tertibi');
});

test('an even event of the dice does not follow to the coins', async ({ page }) => {
  await event(page).selectOption('even');
  await coin(page).click();
  await expect(event(page)).toHaveValue('sum');
});

test('throws are added up, ringed in the picture and counted for the event', async ({ page }) => {
  await expect(thrown(page)).toHaveCount(0);
  await throwTimes(page, 1).click();
  await expect(thrown(page)).toHaveText(/^W\(A\) = [01]\/1 = [01]$/);
  await expect(page.locator('.last-throw')).toHaveCount(1);
  await throwTimes(page, 10).click();
  await throwTimes(page, 100).click();
  await expect(thrown(page)).toHaveText(/^W\(A\) = \d+\/111 /);
  // The same throws are counted for another event.
  await event(page).selectOption('any');
  await expect(thrown(page)).toHaveText(/\/111 /);
  await dice(page, 2).click();
  await expect(thrown(page)).toHaveCount(0);
});

test('many throws come near P(A), and stop at 10 000', async ({ page }) => {
  await event(page).selectOption('any');
  for (let i = 0; i < 10; i++) await throwTimes(page, 1000).click();
  const text = (await thrown(page).textContent())!;
  const [, hits] = /(\d+)\/10000/.exec(text)!;
  // Six standard deviations of √(pq/n) ≈ 0.005.
  expect(Math.abs(Number(hits) / 10_000 - 91 / 216)).toBeLessThan(0.03);
  await expect(page.locator('.experiment')).toContainText('Iň köp 10000 gezek oklap bolýar.');
  await expect(throwTimes(page, 1)).toBeDisabled();
  await throwTimes(page, 1).focus();
  await page.keyboard.press('Enter');
  await expect(thrown(page)).toHaveText(text);
  await page.getByRole('button', { name: 'Arassala' }).click();
  await expect(thrown(page)).toHaveCount(0);
  await throwTimes(page, 10).click();
  await expect(thrown(page)).toHaveText(/\/10 /);
});
