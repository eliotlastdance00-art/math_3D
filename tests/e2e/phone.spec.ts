import { expect, test, type Page } from '@playwright/test';

const stage = (page: Page) => page.locator('.lab-page .stage');
const entries = (page: Page) => page.locator('main input.entry');

/** Is the middle of the element the element itself, not something pinned over it? */
const isUncovered = (page: Page, index: number) =>
  entries(page).nth(index).evaluate((input) => {
    const { left, top, width, height } = input.getBoundingClientRect();
    return document.elementFromPoint(left + width / 2, top + height / 2) === input;
  });

async function openFree(page: Page) {
  await page.goto('/#matrisa');
  await page.evaluate(() => document.fonts.ready);
  await page.getByRole('button', { name: 'Erkin', exact: true }).click();
}

test('on a phone the picture stays in sight while the matrix is typed, and covers no field', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await openFree(page);
  await expect(stage(page)).toHaveAttribute('data-pinned');
  for (let i = 0; i < 9; i++) {
    await entries(page).nth(i).focus();
    expect(await isUncovered(page, i), `field ${i + 1}`).toBe(true);
  }
  const top = await stage(page).evaluate((element) => element.getBoundingClientRect().bottom);
  expect(top).toBeGreaterThan(0);
});

for (const [name, size] of [
  ['a page zoomed to 200 %', { width: 640, height: 400 }],
  ['a page zoomed to 400 %', { width: 320, height: 256 }],
] as const) {
  test(`on ${name} the picture is not pinned and every field can be reached`, async ({ page }) => {
    await page.setViewportSize(size);
    await openFree(page);
    await expect(stage(page)).not.toHaveAttribute('data-pinned');
    for (let i = 0; i < 9; i++) {
      await entries(page).nth(i).focus();
      expect(await isUncovered(page, i), `field ${i + 1}`).toBe(true);
    }
  });
}

test('when the keyboard takes half the screen the picture lets go, and pins again after', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await openFree(page);
  await expect(stage(page)).toHaveAttribute('data-pinned');
  // The visual viewport is what the on-screen keyboard shrinks.
  await page.setViewportSize({ width: 375, height: 340 });
  await expect(stage(page)).not.toHaveAttribute('data-pinned');
  await entries(page).nth(8).focus();
  expect(await isUncovered(page, 8)).toBe(true);
  await page.setViewportSize({ width: 375, height: 667 });
  await expect(stage(page)).toHaveAttribute('data-pinned');
});

test('a phone on its side keeps the slider and its button in sight', async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await openFree(page);
  for (const control of [page.getByRole('slider'), page.getByRole('button', { name: 'Geçişi görkez' })]) {
    await expect(control).toBeInViewport({ ratio: 1 });
  }
  await page.mouse.wheel(0, 600);
  await expect(page.getByRole('button', { name: 'Geçişi görkez' })).toBeInViewport({ ratio: 1 });
});

test('Funksiýa on a phone: the formula and the sliders are not covered by the pinned picture', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/#funksiya');
  await page.getByRole('button', { name: 'Erkin', exact: true }).click();
  await page.getByRole('button', { name: 'y = y₀', exact: true }).click();
  for (const field of [page.locator('main .formula-text'), page.getByRole('slider', { name: 'x₀' }), page.getByRole('slider', { name: 'y₀' })]) {
    await field.focus();
    await field.scrollIntoViewIfNeeded();
    const uncovered = await field.evaluate((element) => {
      const { left, top, width, height } = element.getBoundingClientRect();
      return element.contains(document.elementFromPoint(left + width / 2, top + height / 2));
    });
    expect(uncovered).toBe(true);
  }
});

test('Funksiýa tasks can be solved from the keyboard alone', async ({ page }) => {
  await page.goto('/#funksiya');
  const choice = page.locator('.choices button').first();
  await choice.focus();
  await page.keyboard.press('Enter');
  const heading = page.locator('main .panel').getByRole('heading', { level: 2 });
  await expect(heading).toBeFocused();
  await expect(heading).toHaveText(/^(Dogry|Nädogry)/);
  // The formula, the solution, then the next task.
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Täze ýumuş' })).toBeFocused();
});

test('Yzygiderlik on a phone: both fields and every ε are not covered by the pinned graph', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/#yzygiderlik');
  await page.getByRole('button', { name: 'Erkin', exact: true }).click();
  const fields = [page.locator('main .formula-text').nth(0), page.locator('main .formula-text').nth(1), ...(await page.getByRole('group', { name: 'ε etrap' }).getByRole('button').all())];
  expect(fields).toHaveLength(7);
  for (const field of fields) {
    await field.focus();
    await field.scrollIntoViewIfNeeded();
    const uncovered = await field.evaluate((element) => {
      const { left, top, width, height } = element.getBoundingClientRect();
      return element.contains(document.elementFromPoint(left + width / 2, top + height / 2));
    });
    expect(uncovered).toBe(true);
  }
});

test('Yzygiderlik tasks can be solved from the keyboard alone', async ({ page }) => {
  await page.goto('/#yzygiderlik');
  await page.locator('.choices button').first().focus();
  await page.keyboard.press('Enter');
  const heading = page.locator('main .panel').getByRole('heading', { level: 2 });
  await expect(heading).toBeFocused();
  await expect(heading).toHaveText(/^(Dogry|Nädogry)/);
  // The formula, the solution, then the next task.
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Täze ýumuş' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(heading).toBeFocused();
  await expect(page.locator('.choices button').first()).toBeVisible();
});

test('a task’s formula is seen whole on a phone, however long', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/#yzygiderlik');
  const field = page.locator('main .formula-text');
  let longest = 0;
  for (let task = 0; task < 25; task++) {
    longest = Math.max(longest, (await field.inputValue()).length);
    const hidden = await field.evaluate((element) => [element.scrollWidth - element.clientWidth, element.scrollHeight - element.clientHeight]);
    expect(Math.max(...hidden), await field.inputValue()).toBeLessThanOrEqual(1);
    await page.locator('.choices button').first().click();
    await page.locator('.panel .actions button').click();
  }
  // Long ones did come.
  expect(longest).toBeGreaterThan(14);
});

test('Ähtimallyk on a phone: every control is reached and not covered by the pinned picture', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/#ahtimallyk');
  await page.evaluate(() => document.fonts.ready);
  await page.getByRole('button', { name: 'Erkin', exact: true }).click();
  await expect(stage(page)).toHaveAttribute('data-pinned');
  await page.locator('.throws button').first().click();
  const controls = await page.locator('main button, main select, main input, main a').all();
  // Two modes, two things, three counts, the event, the sum, four throws, clear, the sheet's link,
  // and the three books the definitions come from.
  expect(controls).toHaveLength(18);
  for (const control of controls) {
    await control.focus();
    const isUncovered = await control.evaluate((element) => {
      // A link in a sentence may wrap: its first line is where a finger would tap.
      const { left, top, width, height } = element.getClientRects()[0]!;
      return element.contains(document.elementFromPoint(left + width / 2, top + height / 2));
    });
    expect(isUncovered, (await control.textContent()) ?? '').toBe(true);
    // A link inside a sentence is exempt from the target size (WCAG 2.2, 2.5.8 Inline).
    if (await control.evaluate((element) => element.closest('.source') !== null)) continue;
    const box = (await control.boundingBox())!;
    expect(box.height, 'tall enough for a finger').toBeGreaterThanOrEqual(44);
  }
});

test('Ähtimallyk tasks can be solved and tried from the keyboard alone', async ({ page }) => {
  await page.goto('/#ahtimallyk');
  await page.locator('.choices button').first().focus();
  await page.keyboard.press('Enter');
  const heading = page.locator('main .panel').getByRole('heading', { level: 2 });
  await expect(heading).toBeFocused();
  await expect(heading).toHaveText('Nädogry. Dogry jogap: 10');
  await page.keyboard.press('Tab');
  await expect(page.locator('.solution summary')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Täze ýumuş' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.locator('.tutor summary')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Jemi 9', exact: true })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('.chance-value')).toContainText('25/216');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: '1 gezek', exact: true })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('.last-throw')).toHaveCount(1);
  // Clearing takes its own button away: the keyboard must not be thrown back to the top.
  await page.getByRole('button', { name: 'Arassala' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('.last-throw')).toHaveCount(0);
  await expect(page.getByRole('button', { name: '1 gezek', exact: true })).toBeFocused();
});

for (const size of [{ width: 844, height: 390 }, { width: 640, height: 400 }, { width: 320, height: 256 }]) {
  test(`Ähtimallyk at ${size.width} × ${size.height}: every control can still be reached`, async ({ page }) => {
    await page.setViewportSize(size);
    await page.goto('/#ahtimallyk');
    await page.getByRole('button', { name: 'Erkin', exact: true }).click();
    for (const control of await page.locator('main button, main select, main input, main a').all()) {
      await control.focus();
      const isUncovered = await control.evaluate((element) => {
        // A link in a sentence may wrap: its first line is where a finger would tap.
        const { left, top, width, height } = element.getClientRects()[0]!;
        return element.contains(document.elementFromPoint(left + width / 2, top + height / 2));
      });
      expect(isUncovered, (await control.textContent()) ?? '').toBe(true);
    }
  });
}

for (const code of ['TK', 'RU', 'EN']) {
  test(`on a phone the menu is one row and the open tool is in sight, ${code}`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto('/#ahtimallyk');
    await page.getByRole('button', { name: new RegExp(`^${code}`) }).click();
    await page.goto('/#kesik');
    await page.goto('/#ahtimallyk');
    const links = page.getByRole('navigation').getByRole('link');
    const tops = await links.evaluateAll((all) => new Set(all.map((a) => a.getBoundingClientRect().top)).size);
    expect(tops).toBe(1);
    await expect(page.locator('.tools [aria-current]')).toBeInViewport({ ratio: 1 });
    await links.first().focus();
    await expect(links.first()).toBeInViewport({ ratio: 1 });
  });
}
