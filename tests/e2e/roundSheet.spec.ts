import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { inkAlone } from './sheetPicture';

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const task = (page: Page) => page.locator('[data-sheet="task"] svg');
const answer = (page: Page) => page.locator('[data-sheet="answer"] svg');
const solid = (page: Page, name: string) => page.getByRole('group', { name: 'Jisim' }).getByRole('button', { name, exact: true });

/** Free mode on the page's first cut: the 4 × 8 cone at 30°, 3 cm. */
async function free(page: Page) {
  await page.goto('/#aylanma');
  await button(page, 'Erkin').click();
  await solid(page, 'Konus').click();
  await page.getByRole('spinbutton', { name: /r =/ }).fill('4');
  await page.getByRole('spinbutton', { name: /h =/ }).fill('8');
  await page.getByRole('slider', { name: 'Ýapgytlyk θ' }).fill('30');
  await page.getByRole('slider', { name: 'Tekizligiň oky kesýän beýikligi' }).fill('3');
}

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'light' });
});

test('the task sheet gives the cone and the plane and asks, without the answers', async ({ page }) => {
  await free(page);
  const label = (await task(page).getAttribute('aria-label')) ?? '';
  expect(label).toContain('Konus: r = 4 sm, h = 8 sm. Tekizlik esas bilen 30° burç düzýär we oky 3 sm beýiklikde kesýär.');
  for (const ask of ['1. Konusyň', '2. Kesigiň görnüşini', '3. Kesigiň ýarym oklaryny', '4. Kesigiň meýdanyny']) expect(label).toContain(ask);
  expect(label).not.toContain('ellips');
  await expect(task(page).locator('.chord')).toHaveCount(0);
});

test('the answer sheet gives γ, the ellipse, its semi-axes and its area, with the cut drawn', async ({ page }) => {
  await free(page);
  await button(page, 'Jogaby görkez').click();
  const label = ((await answer(page).getAttribute('aria-label')) ?? '').replaceAll('\u00a0', ' ');
  for (const part of ['γ = arctg(h/r) ≈ 63,4°; θ = 30° < γ.', 'Kesik ellips.', 'a ≈ 3,1 sm, b ≈ 2,6 sm', 'S ≈ 25,8 sm²']) expect(label).toContain(part);
  await expect(answer(page).locator('.chord')).toHaveCount(1);
});

test('a cut through the apex asks only what it is', async ({ page }) => {
  await free(page);
  await page.getByRole('slider', { name: 'Tekizligiň oky kesýän beýikligi' }).fill('8');
  const label = (await task(page).getAttribute('aria-label')) ?? '';
  expect(label).toContain('1. Kesigiň görnüşini');
  expect(label).not.toContain('2.');
});

test('in task mode the sheet holds the task', async ({ page }) => {
  await page.goto('/#aylanma');
  const given = (await page.locator('main .panel .given').textContent()) ?? '';
  await expect(task(page)).toHaveAttribute('aria-label', new RegExp(given.replace(/[.()^+?]/g, '\\$&')));
});

test('in the dark theme the paper stays dark ink on white', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await free(page);
  await button(page, 'Jogaby görkez').click();
  const colours = await answer(page).evaluate((svg) =>
    [...svg.querySelectorAll('path, line, polygon')].map((shape) => {
      const style = getComputedStyle(shape);
      return [style.fill, style.stroke];
    }),
  );
  const light = (colour: string) => {
    const [r = 0, g = 0, b = 0] = (colour.match(/\d+/g) ?? []).map(Number);
    return r + g + b > 600;
  };
  // Strokes are dark or red; nothing is drawn in the page's light-on-dark colours.
  for (const [, stroke] of colours) if (stroke && stroke !== 'none') expect(light(stroke!), stroke).toBe(false);
});

test.describe('on a screen as sharp as the picture', () => {
  test.use({ deviceScaleFactor: 2.5 });

  test('saves the task and the answer as the pictures on the page', async ({ page }) => {
    await free(page);
    for (const [name, file] of [
      ['Ýumşy surat edip al', 'aylanma-yumus.png'],
      ['Jogaby surat edip al', 'aylanma-jogap.png'],
    ] as const) {
      if (file === 'aylanma-jogap.png') await button(page, 'Jogaby görkez').click();
      const [download] = await Promise.all([page.waitForEvent('download'), button(page, name).click()]);
      expect(download.suggestedFilename()).toBe(file);
      const png = readFileSync(await download.path());
      const alone = await inkAlone(page, file === 'aylanma-yumus.png' ? task(page) : answer(page), png);
      expect(alone.length, `${file}, ink alone at: ${alone.slice(0, 40).join('; ')}`).toBeLessThan(10);
    }
  });
});

test('in every language the texts stay on the paper and off the drawing', async ({ page }) => {
  await free(page);
  for (const code of ['TK', 'RU', 'EN']) {
    await page.getByRole('button', { name: new RegExp(`^${code}`) }).click();
    for (let i = 0; i < 3; i++) {
      await page.locator('.solids button').nth(i).click();
      for (const sheet of [task(page), answer(page)]) {
        await expect(sheet).toBeVisible();
        const problems = await sheet.evaluate((svg) => {
          const paper = svg.getBoundingClientRect();
          const drawing = svg.querySelector('.side-drawing')?.getBoundingClientRect();
          const shape = svg.querySelector('.shape-drawing')?.getBoundingClientRect();
          const covers = (box: DOMRect, other: DOMRect | undefined) =>
            other !== undefined && box.right > other.left + 2 && box.left < other.right - 2 && box.bottom > other.top + 2 && box.top < other.bottom - 2;
          return [...svg.querySelectorAll(':scope > text')]
            .filter((text) => {
              const box = text.getBoundingClientRect();
              return box.right > paper.right - 4 || box.bottom > paper.bottom || covers(box, drawing) || covers(box, shape);
            })
            .map((text) => text.textContent);
        });
        expect(problems, `${code}, solid ${i}`).toEqual([]);
        await page.locator('.turn').click();
      }
    }
  }
});
