import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { open, point } from './stage';

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const task = (page: Page) => page.locator('[data-sheet="task"] svg');
const answer = (page: Page) => page.locator('[data-sheet="answer"] svg');
const showAnswer = (page: Page) => button(page, 'Jogaby görkez').click();

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'light' });
});

test('the sheet says everything needed to solve the task', async ({ page }) => {
  await open(page);
  const sheet = page.getByRole('img', { name: /^Ýumuş / });
  await expect(sheet).toHaveAccessibleName(/Kubuň gapyrgasy 6 sm\./);
  await expect(sheet).toHaveAccessibleName(/Q nokat BB₁ gapyrgada, BQ = 3 sm\./);
  await point(page, 'Q').focus();
  await page.keyboard.press('ArrowRight');
  await expect(sheet).toHaveAccessibleName(/BQ = 3,5 sm\./);
});

test('the answer is closed until it is asked for', async ({ page }) => {
  await open(page);
  await expect(answer(page)).toHaveCount(0);
  await button(page, 'Jogaby görkez').scrollIntoViewIfNeeded();
  const before = await page.locator('.paper').boundingBox();
  await showAnswer(page);
  await expect(answer(page)).toHaveAccessibleName(/Kesik: altyburçluk\. Meýdany ≈ 46,8 sm²$/);
  // In the place of the task: the page neither grows nor jumps.
  await expect(task(page)).toHaveCount(0);
  expect(await page.locator('.paper').boundingBox()).toEqual(before);
  await button(page, 'Ýumşy görkez').click();
  await expect(task(page)).toBeVisible();
  await expect(answer(page)).toHaveCount(0);
});

test('prints the sheet in view and nothing else', async ({ page }) => {
  await page.addInitScript(() => {
    Object.assign(window, { asked: 0, print: () => (window as unknown as { asked: number }).asked++ });
  });
  await open(page);
  const onPaper = async () => {
    await page.emulateMedia({ media: 'print' });
    const seen = {
      task: await task(page).isVisible(),
      answer: await answer(page).isVisible(),
      site: await page.locator('.home').isVisible(),
      buttons: await page.locator('button:visible').count(),
    };
    await page.emulateMedia({ media: 'screen' });
    return seen;
  };
  await button(page, 'Ýumşy çap et').click();
  expect(await onPaper()).toEqual({ task: true, answer: false, site: false, buttons: 0 });
  await showAnswer(page);
  await button(page, 'Jogaby çap et').click();
  expect(await onPaper()).toEqual({ task: false, answer: true, site: false, buttons: 0 });
  expect(await page.evaluate(() => (window as unknown as { asked: number }).asked)).toBe(2);
});

test('takes one A4 page, in the dark theme too', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await open(page);
  const pdf = (await page.pdf({ preferCSSPageSize: true })).toString('latin1');
  expect(pdf.match(/\/Type\s*\/Page\b/g)).toHaveLength(1);
  const [, width, height] = /\/MediaBox\s*\[0 0 ([\d.]+) ([\d.]+)\]/.exec(pdf) ?? [];
  expect(Math.round(Number(width))).toBe(595);
  expect(Math.round(Number(height))).toBe(842);
});

test('the letters keep their places whatever size the sheet is shown at', async ({ page }) => {
  await open(page);
  const moved = await task(page).evaluate((svg) => {
    const places = (width: number) => {
      svg.style.width = `${width}px`;
      return [...svg.querySelectorAll('text')].flatMap((text) =>
        Array.from({ length: text.getNumberOfChars() }, (_, i) => text.getStartPositionOfChar(i).x),
      );
    };
    const small = places(320);
    return Math.max(...places(2000).map((x, i) => Math.abs(x - small[i]!)));
  });
  expect(moved).toBeLessThan(0.1);
});

test.describe('on a screen as sharp as the picture', () => {
  // At one size the two can be compared pixel by pixel: on a plain screen Linux
  // fits the letters to whole pixels, and their edges move.
  test.use({ deviceScaleFactor: 2.5 });

  test('saves a sharp picture with the Turkmen letters in the right font', async ({ page }) => {
    // Notes every letter painted with a font that is not loaded.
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
    await open(page);
    for (const [name, file] of [
      ['Ýumşy surat edip al', 'kesik-yumus.png'],
      ['Jogaby surat edip al', 'kesik-jogap.png'],
    ] as const) {
      if (file === 'kesik-jogap.png') await showAnswer(page);
      const [download] = await Promise.all([page.waitForEvent('download'), button(page, name).click()]);
      expect(download.suggestedFilename()).toBe(file);
      const png = readFileSync(await download.path());
      expect(png.subarray(1, 4).toString()).toBe('PNG');
      expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([2000, 1400]);

      // The picture must be the sheet on the page: nothing missing, nothing moved.
      const sheet = file === 'kesik-yumus.png' ? task(page) : answer(page);
      await sheet.evaluate((svg) => {
        svg.style.cssText = 'position: fixed; inset: 0 auto auto 0; width: 800px; height: 560px; z-index: 9';
      });
      const shot = await sheet.screenshot();
      await sheet.evaluate((svg) => svg.removeAttribute('style'));
      expect([shot.readUInt32BE(16), shot.readUInt32BE(20)]).toEqual([2000, 1400]);
      const shown = shot.toString('base64');
      const alone = await page.evaluate(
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
        [shown, png.toString('base64')],
      );
      expect(alone.length, `${file}, ink alone at: ${alone.slice(0, 40).join('; ')}`).toBeLessThan(10);
    }
    const painted = await page.evaluate(
      () => (window as unknown as { painted: { letters: string; wrong: string } }).painted,
    );
    expect(painted.letters).toContain('Kesigiň');
    expect(painted.wrong).toBe('');
  });
});

test('says so when the picture cannot be made', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.toBlob = (done) => done(null);
  });
  await open(page);
  await button(page, 'Ýumşy surat edip al').click();
  await expect(page.getByRole('alert')).toContainText('Surat taýýar bolmady');
});

test('nothing sticks out of the sheet or covers anything, in any language', async ({ page }) => {
  await open(page);
  for (const code of ['TK', 'RU', 'EN']) {
    await page.getByRole('button', { name: new RegExp(`^${code}`) }).click();
    for (let i = 0; i < 5; i++) {
      await page.locator('.solids button').nth(i).click();
      for (const sheet of [task(page), answer(page)]) {
        await expect(sheet).toBeVisible();
        const problems = await sheet.evaluate((svg) => {
          const paper = svg.getBoundingClientRect();
          const boxes = [...svg.querySelectorAll('text')].map((text) => ({
            text: text.textContent,
            box: text.getBoundingClientRect(),
          }));
          const shape = [...svg.querySelectorAll('polygon')].at(-1)?.getBoundingClientRect();
          const out = boxes.filter(({ box }) => box.right > paper.right - 4 || box.bottom > paper.bottom);
          // Sentences against each other and against the true shape; letters in the drawing have a unit test.
          const sentences = boxes.filter(({ text }) => (text ?? '').length > 5);
          const over = sentences.filter(
            ({ box }, j) =>
              (shape && shape.left > paper.left + paper.width / 2 && box.bottom > shape.top + 4 && box.right > shape.left) ||
              sentences.slice(j + 1).some(({ box: b }) => {
                const [x, y] = [
                  Math.min(box.right, b.right) - Math.max(box.left, b.left),
                  Math.min(box.bottom, b.bottom) - Math.max(box.top, b.top),
                ];
                return x > 0 && y > box.height * 0.3;
              }),
          );
          return [...out, ...over].map(({ text }) => text);
        });
        expect(problems, `${code}, solid ${i}`).toEqual([]);
        await page.locator('.turn').click();
      }
    }
  }
});
