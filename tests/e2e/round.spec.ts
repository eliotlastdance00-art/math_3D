import { expect, test, type Page } from '@playwright/test';

const result = (page: Page) => page.locator('.round-result');
const readout = (page: Page) => page.locator('.round-result .readout');
const tilt = (page: Page) => page.getByRole('slider', { name: 'Ýapgytlyk θ' });
const height = (page: Page) => page.getByRole('slider', { name: 'Tekizligiň oky kesýän beýikligi' });
const solid = (page: Page, name: string) => page.getByRole('group', { name: 'Jisim' }).getByRole('button', { name, exact: true });
const sizeField = (page: Page, letter: string) => page.getByRole('spinbutton', { name: new RegExp(`${letter} =`) });
const side = (page: Page) => page.locator('svg.round-side');

/** Free mode goes on from the task, so each test sets the page's first cut: the 4 × 8 cone at 30°, 3 cm. */
test.beforeEach(async ({ page }) => {
  await page.goto('/#aylanma');
  await page.getByRole('button', { name: 'Erkin', exact: true }).click();
  await solid(page, 'Konus').click();
  await sizeField(page, 'r').fill('4');
  await sizeField(page, 'h').fill('8');
  await tilt(page).fill('30');
  await height(page).fill('3');
  await expect(side(page)).toBeVisible();
});

test('opens on the 4 × 8 cone cut into a whole ellipse', async ({ page }) => {
  await expect(solid(page, 'Konus')).toHaveAttribute('aria-pressed', 'true');
  await expect(sizeField(page, 'r')).toHaveValue('4');
  await expect(sizeField(page, 'h')).toHaveValue('8');
  await expect(tilt(page)).toHaveAttribute('aria-valuetext', '30°');
  await expect(readout(page)).toHaveText('Kesik ellips.');
  await expect(result(page)).toContainText('Ýarym oklary: a ≈ 3,1 sm, b ≈ 2,6 sm.');
  await expect(result(page)).toContainText('Meýdany: S ≈ 25,8 sm².');
  await expect(result(page)).toContainText('θ = 30° < γ ≈ 63,4°');
  await expect(page.getByRole('img', { name: /Kesigiň hakyky şekli: ellips/ })).toBeVisible();
});

test('the tilt step next to γ stands for γ: a parabola; one more degree gives a hyperbola', async ({ page }) => {
  await tilt(page).fill('62');
  await tilt(page).press('ArrowRight');
  await expect(tilt(page)).toHaveAttribute('aria-valuetext', '63,4° = γ');
  await expect(readout(page)).toHaveText('Gapdal üstdäki egri parabola; tekizlik esasy hem kesýär.');
  await expect(result(page)).toContainText('θ = γ ≈ 63,4°');
  await tilt(page).press('ArrowRight');
  await expect(tilt(page)).toHaveAttribute('aria-valuetext', '64°');
  await expect(readout(page)).toContainText('giperbolanyň bir şahasy');
});

test('a tilted cylinder 3 × 20 at 60° gives an ellipse of exactly 18π', async ({ page }) => {
  await solid(page, 'Silindr').click();
  await sizeField(page, 'r').fill('3');
  await sizeField(page, 'h').fill('20');
  await tilt(page).fill('60');
  await height(page).fill('10');
  await expect(readout(page)).toHaveText('Kesik ellips.');
  await expect(result(page)).toContainText('a = 6 sm, b = 3 sm');
  await expect(result(page)).toContainText('S = 18π sm² ≈ 56,5 sm²');
});

test('the sphere: R = 5 cut 3 cm from the centre is a circle of 16π', async ({ page }) => {
  await solid(page, 'Şar').click();
  await expect(tilt(page)).toHaveCount(0);
  await sizeField(page, 'R').fill('5');
  await page.getByRole('slider', { name: 'Merkezden uzaklyk d' }).fill('3');
  await expect(readout(page)).toHaveText('Kesik tegelek.');
  await expect(result(page)).toContainText('r = 4 sm');
  await expect(result(page)).toContainText('S = 16π sm²');
});

test('an upright plane through the cone’s axis gives a triangle', async ({ page }) => {
  await tilt(page).fill('90');
  const offset = page.getByRole('slider', { name: 'Tekizligiň okdan uzaklygy' });
  await expect(offset).toHaveAttribute('max', '4');
  await offset.fill('0');
  await expect(readout(page)).toHaveText('Tekizlik depeden geçýär: kesik üçburçluk.');
});

test('a size outside 2–20 is not taken and says why', async ({ page }) => {
  await sizeField(page, 'r').fill('25');
  await expect(page.getByRole('alert')).toBeVisible();
  await expect(result(page)).toContainText('Ýarym oklary: a ≈ 3,1 sm');
});

test('the side view marks θ, and γ only on the cone', async ({ page }) => {
  await expect(side(page).locator('.tilt text')).toHaveText('θ');
  await expect(side(page).locator('.gamma text')).toHaveText('γ');
  await solid(page, 'Silindr').click();
  await expect(side(page).locator('.tilt text')).toHaveText('θ');
  await expect(side(page).locator('.gamma')).toHaveCount(0);
});

test('a plane at the top of a lowered solid is moved down with it', async ({ page }) => {
  await height(page).fill('8');
  await sizeField(page, 'h').fill('5');
  await expect(height(page)).toHaveValue('5');
});

const scene = (page: Page) => page.locator('svg.round-scene');
const cutPoints = (page: Page) => scene(page).locator('polygon.cut').first().getAttribute('points');

test('the solid is drawn in 3D, and the side view sits beside the true shape', async ({ page }) => {
  expect(await scene(page).locator('polygon.kept').count()).toBeGreaterThanOrEqual(20);
  await expect(scene(page).locator('polygon.cut')).toHaveCount(1);
  await expect(page.locator('main svg.round-side')).toBeVisible();
  await expect(page.locator('main figure').filter({ has: side(page) })).toContainText('Gapdaldan görnüş');
});

test('the arrow keys and a drag turn the solid', async ({ page }) => {
  const before = await cutPoints(page);
  const turner = page.getByRole('group', { name: 'Jisimi aýlamak: süýre ýa-da ok düwmelerini ulan' });
  await turner.focus();
  await page.keyboard.press('ArrowRight');
  const turned = await cutPoints(page);
  expect(turned).not.toBe(before);
  const box = await turner.boundingBox();
  if (!box) throw new Error('the picture is not on the page');
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + 100, box.y + box.height / 2, { steps: 5 });
  await page.mouse.up();
  expect(await cutPoints(page)).not.toBe(turned);
});

test('a plane that only touches the solid shows no cut, but still shows the plane', async ({ page }) => {
  await solid(page, 'Silindr').click();
  await tilt(page).fill('90');
  await page.getByRole('slider', { name: 'Tekizligiň okdan uzaklygy' }).fill('4');
  await expect(scene(page).locator('polygon.cut')).toHaveCount(0);
  await expect(scene(page).locator('polygon.pane')).toHaveCount(1);
});

test('the definitions name the book and its pages', async ({ page }) => {
  const cards = page.locator('section.theory article.card');
  await expect(page.getByRole('heading', { name: 'Kesgitlemeler we teoremalar' })).toBeVisible();
  await expect(cards).toHaveCount(5);
  await expect(cards.nth(2).locator('.source')).toContainText('sah. 137–138');
  await expect(cards.nth(4).locator('.source')).toHaveCount(0);
});

test('on a 320 px phone each part of a card’s formula stays on one line, in every language', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  for (const code of ['TK', 'RU', 'EN']) {
    await page.getByRole('button', { name: new RegExp(`^${code}`) }).click();
    const parts = page.locator('section.theory .formula-line span');
    await expect(parts.first()).toBeAttached();
    const broken = await parts.evaluateAll((spans) =>
      spans.filter((span) => span.getBoundingClientRect().height > parseFloat(getComputedStyle(span).lineHeight) * 1.5).map((span) => span.textContent),
    );
    expect(broken, code).toEqual([]);
  }
});
