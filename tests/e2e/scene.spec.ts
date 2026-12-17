import { expect, test, type Page } from '@playwright/test';

const point = (page: Page, name: string) => page.getByRole('slider', { name: `${name} nokat` });
const placeOf = (page: Page, name: string) => point(page, name).getAttribute('aria-valuetext');

async function centreOf(page: Page, name: string) {
  const box = await point(page, name).locator('.dot').boundingBox();
  if (!box) throw new Error(`${name} is not on the page`);
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

async function open(page: Page) {
  await page.goto('/');
  await expect(point(page, 'P')).toBeVisible();
  await expect(page.locator('canvas')).toBeVisible();
}

/** Colour [r, g, b] on the screen. */
async function colorAt(page: Page, x: number, y: number): Promise<number[]> {
  const image = (await page.screenshot()).toString('base64');
  return page.evaluate(
    async ([data, px, py]) => {
      const bitmap = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob());
      const context = new OffscreenCanvas(bitmap.width, bitmap.height).getContext('2d');
      context?.drawImage(bitmap, 0, 0);
      return [...(context?.getImageData(px, py, 1, 1).data ?? [])].slice(0, 3);
    },
    [image, Math.round(x), Math.round(y)] as const,
  );
}

async function stageCentre(page: Page) {
  const box = await page.locator('.canvas').boundingBox();
  if (!box) throw new Error('no stage');
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

test('draws a green solid, also after the theme changes', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await open(page);
  const { x, y } = await stageCentre(page);
  const isGreen = ([r = 0, g = 0, b = 0]: number[]) => g > r + 25 && g > b + 10;
  await expect.poll(async () => isGreen(await colorAt(page, x, y + 40))).toBe(true);
  const light = await colorAt(page, x, y + 40);
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect.poll(async () => (await colorAt(page, x, y + 40)).join()).not.toBe(light.join());
  expect(isGreen(await colorAt(page, x, y + 40))).toBe(true);
});

test('slides a point along its edge with the mouse', async ({ page }) => {
  await open(page);
  expect(await placeOf(page, 'Q')).toBe('BB₁ gapyrga, B depeden 3 sm');
  const from = await centreOf(page, 'Q');
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(from.x, from.y - 60, { steps: 5 });
  await page.mouse.up();
  expect(await placeOf(page, 'Q')).toMatch(/^BB₁ gapyrga, B depeden (4|4,5|5) sm$/);
  // The others did not move.
  expect(await placeOf(page, 'P')).toContain('3 sm');
});

test('turns the solid when the empty part is dragged; the points follow', async ({ page }) => {
  await open(page);
  const place = await placeOf(page, 'P');
  const before = await centreOf(page, 'P');
  const { x, y } = await stageCentre(page);
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 80, y + 10, { steps: 5 });
  await page.mouse.up();
  const after = await centreOf(page, 'P');
  expect(Math.hypot(after.x - before.x, after.y - before.y)).toBeGreaterThan(20);
  expect(await placeOf(page, 'P')).toBe(place);
});

test('works from the keyboard', async ({ page }) => {
  await open(page);
  await point(page, 'P').focus();
  await page.keyboard.press('ArrowRight');
  expect(await placeOf(page, 'P')).toContain('3,5 sm');
  const edge = (await placeOf(page, 'P'))?.split(' ')[0];
  await page.keyboard.press('PageUp');
  expect((await placeOf(page, 'P'))?.split(' ')[0]).not.toBe(edge);

  const before = await centreOf(page, 'Q');
  await page.locator('.controls').focus();
  await page.keyboard.press('ArrowRight');
  expect((await centreOf(page, 'Q')).x).not.toBeCloseTo(before.x, 0);
});

test('a second finger does not disturb the first', async ({ page }) => {
  await open(page);
  const { x, y } = await stageCentre(page);
  const finger = (type: string, pointerId: number, px: number, py: number) =>
    page.locator('.controls').dispatchEvent(type, {
      pointerId, pointerType: 'touch', clientX: px, clientY: py, bubbles: true,
    });
  // Synthetic pointers cannot be captured; the stage must still follow the first one only.
  await page.evaluate(() => {
    Element.prototype.setPointerCapture = () => undefined;
  });
  await finger('pointerdown', 11, x, y);
  await finger('pointermove', 11, x + 30, y);
  const held = await centreOf(page, 'P');
  await finger('pointerdown', 12, x + 200, y + 100);
  await finger('pointermove', 12, x - 200, y - 100);
  expect(await centreOf(page, 'P')).toEqual(held);
  await finger('pointermove', 11, x + 60, y);
  expect(await centreOf(page, 'P')).not.toEqual(held);
});

test('points stay on their edges when the window changes size', async ({ page }) => {
  await open(page);
  await page.setViewportSize({ width: 600, height: 900 });
  await expect.poll(async () => (await page.locator('.canvas').boundingBox())?.width).toBe(600);
  const { x, y } = await centreOf(page, 'Q');
  // Q is 3 of 6 cm up its edge: taking hold of it without moving must not shift it.
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 1, y);
  await page.mouse.up();
  expect(await placeOf(page, 'Q')).toBe('BB₁ gapyrga, B depeden 3 sm');
  const canvas = await page.locator('canvas').boundingBox();
  expect(canvas).toEqual(await page.locator('.canvas').boundingBox());
});

test('every solid opens with three points, at phone width too', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await open(page);
  for (const name of ['Parallelepiped', 'Prizma', 'Piramida', 'Tetraedr', 'Kub']) {
    await page.getByRole('button', { name }).click();
    await expect(page.getByRole('slider')).toHaveCount(3);
    const stage = await page.locator('.canvas').boundingBox();
    for (const p of ['P', 'Q', 'R']) {
      const { x, y } = await centreOf(page, p);
      expect(x).toBeGreaterThan(stage!.x);
      expect(x).toBeLessThan(stage!.x + stage!.width);
      expect(y).toBeGreaterThan(stage!.y);
      expect(y).toBeLessThan(stage!.y + stage!.height);
    }
  }
});

test('says so when the browser has no WebGL', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await page.goto('/');
  await expect(page.getByText('3D sahna açylmady')).toBeVisible();
  await page.getByRole('button', { name: /^RU/ }).click();
  await expect(page.getByText('Трёхмерная сцена не открылась')).toBeVisible();
});

test('tells a person on a slow network that the scene is loading', async ({ page }) => {
  let release = () => {};
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route(/SolidScene.*\.js/, async (route) => {
    await held;
    await route.continue();
  });
  await page.goto('/');
  await expect(page.getByText('3D sahna ýüklenýär')).toBeVisible();
  release();
  await expect(point(page, 'P')).toBeVisible();
  await expect(page.getByText('3D sahna ýüklenýär')).toBeHidden();
});

test('says so when the 3D code does not load; the text is there before it', async ({ page }) => {
  await page.route(/SolidScene.*\.js/, (route) => route.abort());
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByText('3D sahna açylmady')).toBeVisible();
});
