import { expect, test, type Page } from '@playwright/test';
import { centreOf, open, point, redShare, stageCentre } from './stage';

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const result = (page: Page) => page.locator('.panel h2');

test.use({ colorScheme: 'light' });

test('a right guess: the solid opens and the answer is explained', async ({ page }) => {
  await open(page);
  expect(await redShare(page)).toBe(0);
  await button(page, 'altyburçluk').click();
  await expect(result(page)).toHaveText('Dogry, altyburçluk!');
  await expect(page.getByText('Bu jisimiň 6 grany bar')).toBeVisible();
  // A regular hexagon with side √18 ≈ 4,2: area 27√3 ≈ 46,8.
  await expect(page.getByRole('img', { name: /altyburçluk.*4,2; 4,2; 4,2; 4,2; 4,2; 4,2$/ })).toBeVisible();
  await expect(page.getByText('Meýdany ≈ 46,8 sm²')).toBeVisible();
  await expect.poll(() => redShare(page)).toBeGreaterThan(0.1);
});

test('a wrong guess says what came out', async ({ page }) => {
  await open(page);
  await button(page, 'üçburçluk').click();
  await expect(result(page)).toHaveText('Ýok, altyburçluk çykdy');
  // It also says that the button was a guess, and what really decides the shape.
  await expect(page.getByText('Seniň çaklamaň: üçburçluk. Kesigiň şeklini üýtgetmek üçin P, Q, R')).toBeVisible();
});

test('the pieces join, leaving the line of the cut, and part again', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page);
  await button(page, 'altyburçluk').click();
  await expect.poll(() => redShare(page)).toBeGreaterThan(0.1);
  await button(page, 'Bölekleri birleşdir').click();
  await expect.poll(() => redShare(page)).toBeLessThan(0.02);
  expect(await redShare(page)).toBeGreaterThan(0.001);
  await button(page, 'Bölekleri aýyr').click();
  await expect.poll(() => redShare(page)).toBeGreaterThan(0.1);
});

test('a point moved after the cut changes the answer, not the guess', async ({ page }) => {
  await open(page);
  await button(page, 'altyburçluk').click();
  // Taking hold of a point without moving it changes nothing.
  const { x, y } = await centreOf(page, 'Q');
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 1, y);
  await page.mouse.up();
  await expect(result(page)).toHaveText('Dogry, altyburçluk!');

  await point(page, 'Q').focus();
  await page.keyboard.press('ArrowRight');
  await expect(result(page)).toHaveText(/^Indi kesik /);
  await expect(page.getByText('Meýdany ≈ 46,8 sm²')).toBeHidden();
  await expect(point(page, 'Q')).toBeFocused();
});

test('a new task asks the question again; focus follows both ways', async ({ page }) => {
  await open(page);
  await button(page, 'altyburçluk').focus();
  await page.keyboard.press('Enter');
  await expect(result(page)).toHaveText(/^Dogry/);
  await expect(result(page)).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.locator('.solution summary')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(button(page, 'Täze ýumuş')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(result(page)).toHaveText('Kesik näçeburçluk bolar?');
  await expect(result(page)).toBeFocused();
  await expect.poll(() => redShare(page)).toBe(0);
});

test('every solid offers its own answers and starts uncut', async ({ page }) => {
  await open(page);
  const guesses = { Parallelepiped: 4, Prizma: 3, Piramida: 3, Tetraedr: 2, Kub: 4 };
  for (const [name, count] of Object.entries(guesses)) {
    await button(page, name).click();
    await expect(result(page)).toHaveText('Kesik näçeburçluk bolar?');
    await expect(button(page, name)).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.guesses button')).toHaveCount(count);
    await button(page, 'dörtburçluk').click();
    await expect(result(page)).toHaveText(/^(Dogry|Ýok), /);
  }
});

test('another solid chosen during the cut stays whole', async ({ page }) => {
  await open(page);
  await button(page, 'altyburçluk').click();
  await page.waitForTimeout(300);
  await button(page, 'Prizma').click();
  await page.waitForTimeout(1200);
  await expect(result(page)).toHaveText('Kesik näçeburçluk bolar?');
  expect(await redShare(page)).toBe(0);
});

test('turning by hand wins over the animation, and the cut still opens', async ({ page }) => {
  await open(page);
  const { x, y } = await stageCentre(page);
  await button(page, 'altyburçluk').click();
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 60, y, { steps: 4 });
  const held = await centreOf(page, 'P');
  await page.waitForTimeout(1300);
  expect(await centreOf(page, 'P')).toEqual(held);
  await page.mouse.up();
  expect(await redShare(page)).toBeGreaterThan(0.02);
});

test('with reduced motion the cut is there at once', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => {
    const draw = window.requestAnimationFrame.bind(window);
    let frames = 0;
    window.requestAnimationFrame = (callback) => {
      frames++;
      document.documentElement.dataset.frames = String(frames);
      return draw(callback);
    };
  });
  await open(page);
  await button(page, 'Tetraedr').click();
  await page.waitForTimeout(300);
  const frames = () => page.evaluate(() => Number(document.documentElement.dataset.frames));
  const before = await frames();
  await button(page, 'dörtburçluk').click();
  await expect.poll(() => redShare(page)).toBeGreaterThan(0.05);
  expect((await frames()) - before).toBeLessThan(12);
});

test('the answer stays when the language changes', async ({ page }) => {
  await open(page);
  await button(page, 'üçburçluk').click();
  await page.getByRole('button', { name: /^RU/ }).click();
  await expect(result(page)).toHaveText('Нет, получился шестиугольник');
  await expect(page.getByText('Площадь ≈ 46,8 см²')).toBeVisible();
  await page.getByRole('button', { name: /^EN/ }).click();
  await expect(result(page)).toHaveText('No, it is a hexagon');
  await expect(page.getByText('Area ≈ 46.8 cm²')).toBeVisible();
});

test('on a 360 px phone the cut is in sight and nothing sticks out', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await open(page);
  for (const code of ['TK', 'RU', 'EN']) {
    await page.getByRole('button', { name: new RegExp(`^${code}`) }).click();
    const last = page.locator('.guesses button').last();
    await last.scrollIntoViewIfNeeded();
    await last.click();
    await expect(page.locator('.canvas')).toBeInViewport({ ratio: 0.99 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth), code).toBe(360);
    await page.locator('.panel .main').click();
  }
});

test('every answer fits its button, whatever the width and language', async ({ page }) => {
  await open(page);
  for (const width of [320, 360, 768, 900, 1280, 1920]) {
    await page.setViewportSize({ width, height: 800 });
    for (const code of ['TK', 'RU', 'EN']) {
      await page.getByRole('button', { name: new RegExp(`^${code}`) }).click();
      const sticksOut = await page.locator('.guesses button').evaluateAll((all) =>
        all.filter((button) => {
          const text = button.querySelector('span')!.getBoundingClientRect();
          return text.right > button.getBoundingClientRect().right - 8;
        }).length,
      );
      expect(sticksOut, `${code} at ${width} px`).toBe(0);
      const pageWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(pageWidth, `${code} at ${width} px`).toBe(width);
    }
  }
});
