import { expect, type Page } from '@playwright/test';

export const point = (page: Page, name: string) => page.getByRole('slider', { name: `${name} nokat` });
export const placeOf = (page: Page, name: string) => point(page, name).getAttribute('aria-valuetext');

export async function centreOf(page: Page, name: string) {
  const box = await point(page, name).locator('.dot').boundingBox();
  if (!box) throw new Error(`${name} is not on the page`);
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

export async function open(page: Page) {
  await page.goto('/#kesik');
  await expect(point(page, 'P')).toBeVisible();
  await expect(page.locator('canvas')).toBeVisible();
}

/** Colour [r, g, b] on the screen. */
export async function colorAt(page: Page, x: number, y: number): Promise<number[]> {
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

export async function stageCentre(page: Page) {
  const box = await page.locator('.canvas').boundingBox();
  if (!box) throw new Error('no stage');
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

/** Share of the stage covered by the red of the section, light theme. */
export async function redShare(page: Page): Promise<number> {
  const image = (await page.locator('.canvas').screenshot()).toString('base64');
  return page.evaluate(async (data) => {
    const bitmap = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob());
    const { width, height } = bitmap;
    const context = new OffscreenCanvas(width, height).getContext('2d');
    context?.drawImage(bitmap, 0, 0);
    const pixels = context?.getImageData(0, 0, width, height).data ?? [];
    let red = 0;
    for (let i = 0; i < pixels.length; i += 4) {
      const [r = 0, g = 0, b = 0] = [pixels[i], pixels[i + 1], pixels[i + 2]];
      if (r > 190 && g < 110 && b < 120) red++;
    }
    return red / (width * height);
  }, image);
}
