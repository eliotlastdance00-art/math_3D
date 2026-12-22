import { expect, test, type Page } from '@playwright/test';

const TOOLS = ['kesik', 'matrisa', 'funksiya', 'yzygiderlik', 'ahtimallyk'];
const solution = (page: Page) => page.locator('.solution');

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
});

for (const tool of TOOLS) {
  test(`${tool}: the solution comes only after the guess, opens from the keyboard and closes with a new task`, async ({ page }) => {
    await page.goto(`/#${tool}`);
    await expect(page.locator('main .panel')).toBeVisible();
    await expect(solution(page)).toHaveCount(0);
    await page.locator('.guesses button, .choices button').first().click();
    const summary = solution(page).getByText('Çözülişi', { exact: true });
    await expect(summary).toBeVisible();
    await expect(solution(page).locator('.working').first()).toBeHidden();
    await summary.focus();
    await page.keyboard.press('Enter');
    await expect(solution(page).locator('.working').first()).toBeVisible();
    await page.getByRole('button', { name: 'Täze ýumuş' }).click();
    await expect(solution(page)).toHaveCount(0);
  });
}

test('Kesik: the open solution draws the diagonals and names the corners', async ({ page }) => {
  await page.goto('/#kesik');
  await page.locator('.guesses button').first().click();
  await expect(page.locator('.split')).toHaveCount(0);
  await solution(page).getByText('Çözülişi', { exact: true }).click();
  // The first cut of the cube is a regular hexagon: four triangles, three diagonals.
  await expect(page.locator('.split line')).toHaveCount(3);
  await expect(page.locator('.split text')).toHaveText(['K', 'L', 'M', 'N', 'T', 'U']);
  await expect(solution(page)).toContainText('≈ 46,77');
});

test('on a 320 px phone the working stays on the screen in every language', async ({ page }) => {
  test.setTimeout(90_000);
  await page.setViewportSize({ width: 320, height: 740 });
  for (const tool of TOOLS) {
    await page.goto(`/#${tool}`);
    for (const code of ['TK', 'RU', 'EN']) {
      await page.getByRole('button', { name: new RegExp(`^${code}`) }).click();
      for (let round = 0; round < 4; round++) {
        await page.locator('.guesses button, .choices button').first().click();
        await solution(page).locator('summary').click();
        const wide = await page.evaluate(() => [
          document.documentElement.scrollWidth - innerWidth,
          ...[...document.querySelectorAll('.solution *')].map((element) => element.getBoundingClientRect().right - innerWidth),
        ].filter((over) => over > 0));
        expect(wide, `${tool}, ${code}`).toEqual([]);
        await page.locator('.panel .main').click();
      }
    }
  }
});
