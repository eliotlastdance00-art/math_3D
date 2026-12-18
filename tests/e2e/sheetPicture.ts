import { expect, type Locator, type Page } from '@playwright/test';

interface Painted {
  letters: string;
  wrong: string;
}

/** Notes every letter painted on a canvas, and those painted with a font that is not loaded. */
export async function notePaintedLetters(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const { fillText } = CanvasRenderingContext2D.prototype;
    const painted = { letters: '', wrong: '' };
    Object.assign(window, { painted });
    CanvasRenderingContext2D.prototype.fillText = function (letter, x, y) {
      painted.letters += letter;
      if (!this.font.includes('Geologica') || !document.fonts.check(this.font, letter)) painted.wrong += letter;
      fillText.call(this, letter, x, y);
    };
  });
}

export const paintedLetters = (page: Page): Promise<Painted> =>
  page.evaluate(() => (window as unknown as { painted: Painted }).painted);

/**
 * Compares a saved picture with the sheet on the page at the same size: where one has ink
 * and the other none within one pixel. Run at deviceScaleFactor 2.5.
 */
export async function inkAlone(page: Page, sheet: Locator, png: Buffer): Promise<string[]> {
  await sheet.evaluate((svg) => {
    (svg as SVGElement).style.cssText = 'position: fixed; inset: 0 auto auto 0; width: 800px; height: 560px; z-index: 9';
  });
  const shot = await sheet.screenshot();
  await sheet.evaluate((svg) => svg.removeAttribute('style'));
  expect([shot.readUInt32BE(16), shot.readUInt32BE(20)]).toEqual([2000, 1400]);
  return page.evaluate(
    async (images) => {
      const [a, b] = await Promise.all(
        images.map(async (data) => createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob())),
      );
      if (!a || !b) return ['no picture'];
      const { width, height } = a;
      const inked = [a, b].map((image) => {
        const context = new OffscreenCanvas(width, height).getContext('2d')!;
        context.drawImage(image, 0, 0);
        const { data } = context.getImageData(0, 0, width, height);
        return (x: number, y: number, limit: number) => (data[(y * width + x) * 4] ?? 255) < limit;
      });
      // Ink in one picture with none within one pixel in the other.
      const alone: string[] = [];
      for (const [only, one, other] of [
        ['page', inked[0]!, inked[1]!],
        ['picture', inked[1]!, inked[0]!],
      ] as const) {
        for (let y = 3; y < height - 3; y++) {
          for (let x = 3; x < width - 3; x++) {
            if (!one(x, y, 225)) continue;
            let isNear = false;
            for (let i = 0; i < 9 && !isNear; i++) {
              isNear = other(x + (i % 3) - 1, y + Math.floor(i / 3) - 1, 245);
            }
            if (!isNear) alone.push(`${only} ${x},${y}`);
          }
        }
      }
      return alone;
    },
    [shot.toString('base64'), png.toString('base64')],
  );
}

