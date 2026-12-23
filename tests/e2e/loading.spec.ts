import { expect, test, type Page } from '@playwright/test';
import { centreOf, placeOf, point, redShare } from './stage';

const SCENE = /SolidScene.*\.js/;
const flat = (page: Page) => page.locator('.flat-scene');

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'light' });
});

/** Everything a person does, without the 3D scene. */
async function useFlat(page: Page) {
  await expect(flat(page)).toBeVisible();
  const { x, y } = await centreOf(page, 'Q');
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, y - 60, { steps: 5 });
  await page.mouse.up();
  expect(await placeOf(page, 'Q')).toMatch(/B depeden (4|4,5|5) sm$/);
  await page.getByRole('button', { name: 'altyburçluk' }).click();
  await expect(page.locator('.panel h2')).toContainText('Dogry');
  expect(await redShare(page)).toBeGreaterThan(0.05);
}

test('can be used while the 3D scene is still on its way', async ({ page }) => {
  let arrive = () => {};
  const arrived = new Promise<void>((resolve) => (arrive = resolve));
  await page.route(SCENE, async (route) => {
    await arrived;
    await route.continue();
  });
  await page.goto('/#kesik');
  await useFlat(page);
  arrive();
  await expect(page.locator('canvas')).toBeVisible();
  await expect(flat(page)).toHaveCount(0);
  expect(await redShare(page)).toBeGreaterThan(0.05);
});

test('works without the 3D scene when its file does not arrive', async ({ page }) => {
  await page.route(SCENE, (route) => route.abort());
  await page.goto('/#kesik');
  await useFlat(page);
});

test('works on a computer without WebGL', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await page.goto('/#kesik');
  await useFlat(page);
});

test('the change from the flat drawing to the 3D scene is not seen', async ({ page }) => {
  for (const step of ['whole', 'apart', 'joined']) {
    const pictures: string[] = [];
    for (const isFlat of [true, false]) {
      await page.unrouteAll();
      if (isFlat) await page.route(SCENE, (route) => route.abort());
      // The same address with a hash would not load the page again.
      await page.goto('about:blank');
      await page.goto('/#kesik');
      await expect(point(page, 'P')).toBeVisible();
      await expect(flat(page)).toHaveCount(isFlat ? 1 : 0);
      if (step !== 'whole') await page.getByRole('button', { name: 'altyburçluk' }).click();
      if (step === 'joined') await page.locator('.panel .actions button').nth(1).click();
      await page.waitForTimeout(300);
      await page.mouse.move(0, 0);
      pictures.push((await page.locator('.canvas').screenshot()).toString('base64'));
    }
    const differs = await page.evaluate(async (images) => {
      const [a, b] = await Promise.all(
        images.map(async (data) => {
          const bitmap = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob());
          const context = new OffscreenCanvas(bitmap.width, bitmap.height).getContext('2d')!;
          context.drawImage(bitmap, 0, 0);
          return context.getImageData(0, 0, bitmap.width, bitmap.height);
        }),
      );
      const { width, height } = a!;
      const isLike = (i: number, j: number) =>
        [0, 1, 2].every((c) => Math.abs(a!.data[i + c]! - b!.data[j + c]!) < 30);
      // The edges are smoothed in another way, so a pixel may look like its neighbour.
      let count = 0;
      for (let y = 1; y < height - 1; y++) {
        for (let x = 1; x < width - 1; x++) {
          const i = (y * width + x) * 4;
          let isFound = false;
          for (let k = 0; k < 9 && !isFound; k++) {
            isFound = isLike(i, i + ((k % 3) - 1 + (Math.floor(k / 3) - 1) * width) * 4);
          }
          if (!isFound) count++;
        }
      }
      return count / (width * height);
    }, pictures);
    expect(differs, step).toBeLessThan(0.01);
  }
});

test('a tool whose code does not arrive says so, with the menu still there', async ({ page }) => {
  await page.route(/MatrixPage.*\.js/, (route) => route.abort());
  await page.goto('/#matrisa');
  await expect(page.getByRole('alert')).toHaveText('Bu sahypa ýüklenmedi. Interneti barla we sahypany täzeden aç.');
  await expect(page.getByRole('link', { name: 'Kesik' })).toBeVisible();
});

test('the start page does not wait for the tools, and fetches them once it is shown', async ({ page }) => {
  const fetched: string[] = [];
  page.on('request', (request) => fetched.push(request.url()));
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect.poll(() => fetched.filter((url) => /(Cut|Matrix|Surface|Sequence|Chance)Page.*\.js/.test(url)).length).toBe(5);
});
