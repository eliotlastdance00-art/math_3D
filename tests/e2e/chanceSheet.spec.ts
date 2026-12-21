import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { inkAlone, notePaintedLetters, paintedLetters } from './sheetPicture';

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const task = (page: Page) => page.locator('[data-sheet="task"] svg');
const answer = (page: Page) => page.locator('[data-sheet="answer"] svg');
const event = (page: Page) => page.getByRole('combobox', { name: 'A waka' });

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'light' });
  await notePaintedLetters(page);
  await page.goto('/#ahtimallyk');
  await page.evaluate(() => document.fonts.ready);
});

test('the opening task on paper asks about both sums and does not say which', async ({ page }) => {
  await expect(task(page)).toHaveAccessibleName(
    'Ýumuş 3 kubjagaz oklanýar. Her öýjük bir netije (a; b; c). Her tablisa kubuň bir gaty. ' +
      '1. Jemi 10 bolan öýjükleri boýa, jemi 9 bolanlary tegelekle. 2. Iki wakanyň ähtimallygyny tap. 3. Haýsy jem köp düşer? Düşündir.',
  );
  // Six layers of 36 cells, all empty (one more rect is the paper).
  await expect(task(page).locator('rect')).toHaveCount(217);
  await expect(task(page).locator('.full, .ring')).toHaveCount(0);
  await button(page, 'Jogaby görkez').click();
  await expect(answer(page).locator('.full')).toHaveCount(27);
  await expect(answer(page).locator('.ring')).toHaveCount(25);
  await expect(answer(page)).toHaveAccessibleName(
    /Jemi 9: 3 · 6 \+ 2 · 3 \+ 1 = 25\. Jemi 10: 3 · 6 \+ 3 · 3 = 27\. 2\. Jemi 9: P = 25\/216 ≈ 0,116\. Jemi 10: P = 27\/216 = 0,125\. 3\. Jemi 10 köp düşer: netijesi köp\.$/,
  );
});

test('every event has as many coloured cells as m', async ({ page }) => {
  await button(page, 'Erkin').click();
  await expect(task(page)).toHaveAccessibleName(/3 kubjagaz oklanýar\. A waka: jemi 10\. .* 1\. A wakanyň netijelerini boýa/);
  await button(page, 'Jogaby görkez').click();
  for (const [thing, counts] of [['Kubjagaz', ['1 kubjagaz', '2 kubjagaz', '3 kubjagaz']], ['Teňňe', ['1 teňňe', '2 teňňe', '3 teňňe']]] as const) {
    await button(page, thing).click();
    for (const count of counts) {
      await button(page, count).click();
      for (const kind of await event(page).locator('option').evaluateAll((all) => all.map((o) => (o as HTMLOptionElement).value))) {
        await event(page).selectOption(kind);
        const [, m, n] = /(\d+)\/(\d+)/.exec((await page.locator('.chance-value').first().textContent()) ?? '') ?? [];
        await expect(answer(page).locator('.full'), `${count} ${kind}`).toHaveCount(Number(m));
        await expect(answer(page).locator('rect')).toHaveCount(Number(n) + 1);
        await expect(answer(page)).toHaveAccessibleName(new RegExp(`m = ${m}\\. .*n = ${n}\\. .*2\\. P\\(A\\) = ${m}/${n} `));
      }
    }
  }
});

test('a single die has a number, not a sum', async ({ page }) => {
  await button(page, 'Erkin').click();
  await button(page, '1 kubjagaz').click();
  await expect(task(page)).toHaveAccessibleName(/^Ýumuş Bir kubjagaz oklanýar\. A waka: düşen san 6\. Her öýjük bir netije\. 1\./);
  await event(page).selectOption('even');
  await expect(task(page)).toHaveAccessibleName(/A waka: jübüt san düşýär\./);
});

test.describe('on a screen as sharp as the picture', () => {
  test.use({ deviceScaleFactor: 2.5 });

  test('saves the task and the answer as the pictures on the page', async ({ page }) => {
    for (const [name, file] of [
      ['Ýumşy surat edip al', 'ahtimallyk-yumus.png'],
      ['Jogaby surat edip al', 'ahtimallyk-jogap.png'],
    ] as const) {
      const isAnswer = file === 'ahtimallyk-jogap.png';
      if (isAnswer) await button(page, 'Jogaby görkez').click();
      const [download] = await Promise.all([page.waitForEvent('download'), button(page, name).click()]);
      expect(download.suggestedFilename()).toBe(file);
      const alone = await inkAlone(page, isAnswer ? answer(page) : task(page), readFileSync(await download.path()));
      expect(alone.length, `${file}, ink alone at: ${alone.slice(0, 40).join('; ')}`).toBeLessThan(10);
    }
    expect((await paintedLetters(page)).wrong).toBe('');
  });
});

test('in every language all the texts stay on the paper and off the tables', async ({ page }) => {
  const outside = (sheet: ReturnType<typeof task>) =>
    sheet.evaluate((svg) => {
      const box = svg.getBoundingClientRect();
      const unit = box.width / 800;
      const cells = [...svg.querySelectorAll('rect')].slice(1).map((cell) => cell.getBoundingClientRect());
      return [...svg.querySelectorAll('text')]
        .filter((text) => {
          const r = text.getBoundingClientRect();
          const isOnTable = cells.some((c) => r.left < c.right - unit && c.left + unit < r.right && r.top + 3 * unit < c.bottom && c.top < r.bottom - 5 * unit);
          return isOnTable || r.left < box.left + 8 * unit || r.right > box.right - 8 * unit || r.bottom > box.bottom - 6 * unit;
        })
        .map((text) => text.textContent);
    });
  const turn = page.locator('.worksheets .turn');
  const both = async (label: string) => {
    expect(await outside(task(page)), `${label}, task`).toEqual([]);
    await turn.click();
    expect(await outside(answer(page)), `${label}, answer`).toEqual([]);
    await turn.click();
  };
  for (const code of ['TK', 'RU', 'EN']) {
    await page.getByRole('button', { name: new RegExp(`^${code}`) }).click();
    const modes = page.locator('main .modes');
    if (code === 'TK') await both(`${code}, 9 or 10`);
    await modes.first().locator('button').nth(1).click();
    for (const thing of [0, 1]) {
      await modes.nth(1).locator('button').nth(thing).click();
      for (const count of [0, 1, 2]) {
        await modes.nth(2).locator('button').nth(count).click();
        const select = page.locator('main select');
        for (const kind of await select.locator('option').evaluateAll((all) => all.map((o) => (o as HTMLOptionElement).value))) {
          await select.selectOption(kind);
          await both(`${code}, ${thing}, ${count + 1}, ${kind}`);
        }
      }
    }
  }
});
