import { expect, test, type Page } from '@playwright/test';

const formula = (page: Page) => page.getByRole('textbox', { name: 'z = f(x, y) funksiýanyň formulasy' });
const examples = (page: Page) => page.getByRole('combobox', { name: 'Taýýar mysallar' });
const faces = (page: Page) => page.locator('.surface-scene polygon:not(.axes polygon)');
const readout = (page: Page) => page.locator('main .readout');
const cut = (page: Page, name: string) => page.getByRole('group', { name: 'Kesik' }).getByRole('button', { name, exact: true });
const picture = (page: Page) =>
  faces(page).evaluateAll((all) => all.slice(0, 40).map((face) => face.getAttribute('points')).join('|'));

/** Free mode goes on from the task's function and cut: start every test from the same place. */
async function openFree(page: Page) {
  await page.getByRole('button', { name: 'Erkin', exact: true }).click();
  await examples(page).selectOption('bowl');
  await cut(page, 'y = y₀').click();
  await page.getByRole('slider', { name: 'x₀' }).fill('1');
  await page.getByRole('slider', { name: 'y₀' }).fill('0.5');
  await cut(page, 'z = C').click();
  await page.getByRole('slider', { name: 'C' }).fill('2');
}

test.beforeEach(async ({ page }) => {
  await page.goto('/#funksiya');
  await openFree(page);
});

test('Funksiýa opens from the menu with the paraboloid', async ({ page }) => {
  await page.goto('/#kesik');
  await page.getByRole('navigation').getByRole('link', { name: 'Funksiýa' }).click();
  await expect(page).toHaveURL(/#funksiya$/);
  await expect(page).toHaveTitle('Funksiýa: iki üýtgeýänli funksiýanyň grafigi — Math 3D');
  await openFree(page);
  await expect(formula(page)).toHaveValue('x^2 + y^2');
  await expect(examples(page)).toHaveValue('bowl');
  // 24 × 24 cells, some split by the cut; only the corners of the bowl, wholly above the box, are left out.
  expect(await faces(page).count()).toBeGreaterThan(450);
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
  // The plane x = x₀ = 1 splits the same cells whatever the function.
  await cut(page, 'x = x₀').click();
  await formula(page).fill('x + y');
  const whole = await faces(page).count();
  await formula(page).fill('1/x');
  await expect.poll(() => faces(page).count()).toBeLessThan(whole);
  await formula(page).fill('sqrt(x)');
  // Only x ≥ 0: about half of the cells.
  await expect.poll(() => faces(page).count()).toBeLessThan(whole * 0.65);
});

test('the picture turns with the arrow keys', async ({ page }) => {
  const before = await picture(page);
  await page.getByRole('group', { name: 'Suraty aýlamak: ok düwmelerini ulan' }).focus();
  await page.keyboard.press('ArrowLeft');
  expect(await picture(page)).not.toBe(before);
});


test('z = C cuts out the level curve and carries it down to the xy plane', async ({ page }) => {
  await expect(cut(page, 'z = C')).toHaveAttribute('aria-pressed', 'true');
  await expect(readout(page)).toHaveText('Kesik aşakdaky xy tekizlige geçirildi: bu f(x, y) = 2 dereje çyzygy.');
  // The part of the bowl above the plane is faint: the cut is its rim.
  expect(await page.locator('.surface-scene polygon[fill-opacity="0.14"]').count()).toBeGreaterThan(50);
  await page.getByRole('slider', { name: 'C' }).fill('3.5');
  await expect(readout(page)).toContainText('f(x, y) = 3,5 dereje');
  await formula(page).fill('x^2 + y^2 + 1');
  await page.getByRole('slider', { name: 'C' }).fill('0.5');
  await expect(readout(page)).toHaveText('z = 0,5 tekizlik üsti kesmeýär: f(x, y) = 0,5 dereje çyzygy ýok.');
});

test('y = y₀ shows f′x as the slope of the tangent at A', async ({ page }) => {
  await cut(page, 'y = y₀').click();
  // x² + y² at A(1; 0,5): f′x = 2x = 2.
  await expect(readout(page)).toHaveText(
    'A(1; 0,5; 1,25) nokatda f′x = tg α = 2. Galtaşýan ýokary galýar: x ulaldygyça funksiýa artýar.',
  );
  await expect(page.locator('.tangent')).toHaveCount(1);
  await page.getByRole('slider', { name: 'x₀' }).fill('-1.5');
  await expect(readout(page)).toContainText('f′x = tg α = −3. Galtaşýan aşak düşýär');
  await page.getByRole('slider', { name: 'x₀' }).fill('0');
  await expect(readout(page)).toContainText('f′x = tg α = 0. Galtaşýan Ox okuna paralel');
});

test('at the tip of a cone there is no derivative and no tangent plane', async ({ page }) => {
  await page.getByRole('combobox', { name: 'Taýýar mysallar' }).selectOption({ label: 'Konus: √(x² + y²)' });
  await cut(page, 'y = y₀').click();
  await page.getByRole('slider', { name: 'y₀' }).fill('0');
  await expect(readout(page)).toContainText('f′x = tg α = 1.');
  await expect(page.locator('.tangent')).toHaveCount(1);
  await page.getByRole('slider', { name: 'x₀' }).fill('0');
  await expect(readout(page)).toHaveText('Bu nokatda funksiýa kesgitlenmedik ýa-da hususy önüm ýok.');
  await expect(page.locator('.tangent')).toHaveCount(0);
  await page.getByRole('button', { name: 'Jogaby görkez' }).click();
  await expect(page.getByRole('img', { name: /^Jogap / })).not.toHaveAccessibleName(/f′x|z = 0/);
});

test('x = x₀ shows f′y, and says so where there is none', async ({ page }) => {
  await examples(page).selectOption('book');
  await cut(page, 'x = x₀').click();
  // x² sin y: f′y = x² cos y; at A(1; 0,5) that is cos 0,5 ≈ 0,878.
  await expect(readout(page)).toContainText('f′y = tg β ≈ 0,878');
  await formula(page).fill('sqrt(x)');
  await page.getByRole('slider', { name: 'x₀' }).fill('-1');
  await expect(readout(page)).toHaveText('Bu nokatda funksiýa kesgitlenmedik ýa-da hususy önüm ýok.');
  await expect(page.locator('.tangent')).toHaveCount(0);
  await expect(page.locator('.point-a')).toHaveCount(0);
});
