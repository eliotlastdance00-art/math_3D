import { expect, test, type Page } from '@playwright/test';

/** Texts cut off or outside the screen, and "the page" when it scrolls sideways. */
const problemsOnScreen = (page: Page) =>
  page.evaluate(() => {
    const texts = [...document.querySelectorAll<HTMLElement>('body *:not(svg, svg *, .visually-hidden)')].filter((element) =>
      [...element.childNodes].some((node) => node instanceof Text && node.data.trim()),
    );
    const cut = texts.filter((element) => {
      const { left, right } = element.getBoundingClientRect();
      // The menu is a row that scrolls sideways on a phone.
      if (element.closest('.tools')) return false;
      const isClipped = element.clientWidth > 0 && element.scrollWidth > element.clientWidth + 1;
      return left < 0 || right > innerWidth || isClipped;
    });
    return [
      ...(document.documentElement.scrollWidth > innerWidth ? ['the page'] : []),
      ...cut.map((element) => element.textContent),
    ];
  });

const heading = {
  tk: 'Jisimi kes, içini gör',
  ru: 'Разрежь тело и загляни внутрь',
  en: 'Cut a solid and look inside',
};

test('opens in Turkmen', async ({ page }) => {
  await page.goto('/#kesik');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading.tk);
  await expect(page.locator('html')).toHaveAttribute('lang', 'tk');
});

test('switches to Russian and remembers it', async ({ page }) => {
  await page.goto('/#kesik');
  await page.getByRole('button', { name: /^RU/ }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading.ru);
  await expect(page).toHaveTitle(/рассеки тело/);
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading.ru);
  await expect(page.locator('html')).toHaveAttribute('lang', 'ru');
});

test('works from the keyboard', async ({ page }) => {
  await page.goto('/#kesik');
  await page.getByRole('button', { name: /^EN/ }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading.en);
  await expect(page.getByRole('button', { name: /^EN/ })).toHaveAttribute('aria-pressed', 'true');
});

test('works when the browser blocks storage', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('blocked', 'SecurityError');
      },
    });
  });
  await page.goto('/#kesik');
  await page.getByRole('button', { name: /^EN/ }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading.en);
});

for (const width of [360, 720, 1280]) {
  test(`fits a ${width} px screen in every language, before and after the cut`, async ({ page }) => {
    await page.setViewportSize({ width, height: 740 });
    await page.goto('/#kesik');
    await expect(page.getByRole('link', { name: 'Kesik' })).toHaveAttribute('aria-current', 'page');
    for (const code of ['TK', 'RU', 'EN']) {
      await page.getByRole('button', { name: new RegExp(`^${code}`) }).click();
      for (let solid = 0; solid < 5; solid++) {
        await page.locator('.solids button').nth(solid).click();
        for (const step of ['before', 'after']) {
          if (step === 'after') await page.locator('.guesses button').first().click();
          const problems = await problemsOnScreen(page);
          expect(problems, `${code}, solid ${solid}, ${step} the cut`).toEqual([]);
        }
      }
    }
  });
}

for (const width of [360, 720, 1280]) {
  test(`the Matrisa page fits a ${width} px screen in every language`, async ({ page }) => {
    await page.setViewportSize({ width, height: 740 });
    await page.goto('/#matrisa');
    for (const code of ['TK', 'RU', 'EN']) {
      await page.getByRole('button', { name: new RegExp(`^${code}`) }).click();
      await expect(page.getByRole('navigation').getByRole('link').nth(1)).toHaveAttribute('aria-current', 'page');
      const modes = page.locator('main [aria-pressed]');
      await modes.first().click();
      expect(await problemsOnScreen(page), `${code}, task`).toEqual([]);
      // Every kind of question, before and after the guess: the arrow question has the longest options.
      for (let task = 0; task < 4; task++) {
        await page.locator('.choices button').first().click();
        expect(await problemsOnScreen(page), `${code}, answered`).toEqual([]);
        await page.locator('.panel .actions button').click();
        expect(await problemsOnScreen(page), `${code}, next task`).toEqual([]);
      }
      await modes.nth(1).click();
      await page.locator('main input.entry').first().fill('x');
      expect(await problemsOnScreen(page), `${code}, free, a wrong number`).toEqual([]);
      await page.locator('.worksheets .turn').click();
      expect(await problemsOnScreen(page), `${code}, the answer sheet`).toEqual([]);
      await page.locator('.worksheets .turn').click();
    }
  });
}

test('asks no other host for anything, and the font loads', async ({ page, baseURL }) => {
  const foreign: string[] = [];
  page.on('request', (request) => {
    if (!request.url().startsWith(baseURL ?? '')) foreign.push(request.url());
  });
  await page.goto('/#kesik');
  await page.getByRole('button', { name: /^RU/ }).click();
  await page.evaluate(() => document.fonts.ready);
  for (const sample of ['a', 'ň', 'Ж']) {
    expect(await page.evaluate((s) => document.fonts.check('700 20px Geologica', s), sample)).toBe(true);
  }
  expect(foreign).toEqual([]);
});

for (const width of [360, 720, 1280]) {
  test(`the Funksiýa page fits a ${width} px screen in every language`, async ({ page }) => {
    await page.setViewportSize({ width, height: 740 });
    await page.goto('/#funksiya');
    for (const code of ['TK', 'RU', 'EN']) {
      await page.getByRole('button', { name: new RegExp(`^${code}`) }).click();
      await expect(page.getByRole('navigation').getByRole('link').nth(2)).toHaveAttribute('aria-current', 'page');
      const modes = page.locator('main > [role="group"]').first().locator('[aria-pressed]');
      await modes.first().click();
      expect(await problemsOnScreen(page), `${code}, task`).toEqual([]);
      // Every kind of question comes round in four tasks; each before and after the guess.
      for (let task = 0; task < 4; task++) {
        await page.locator('.choices button').first().click();
        expect(await problemsOnScreen(page), `${code}, answered`).toEqual([]);
        await page.locator('.panel .actions button').click();
        expect(await problemsOnScreen(page), `${code}, next task`).toEqual([]);
      }
      await modes.nth(1).click();
      for (const cut of ['y = y₀', 'x = x₀', 'z = C']) {
        await page.getByRole('button', { name: cut, exact: true }).click();
        expect(await problemsOnScreen(page), `${code}, free, ${cut}`).toEqual([]);
      }
      await page.locator('main .formula-text').fill('x +* y');
      expect(await problemsOnScreen(page), `${code}, free, a formula that cannot be read`).toEqual([]);
      await page.locator('.worksheets .turn').click();
      expect(await problemsOnScreen(page), `${code}, the answer sheet`).toEqual([]);
      await page.locator('.worksheets .turn').click();
    }
  });
}

for (const width of [360, 720, 1280]) {
  test(`the Yzygiderlik page fits a ${width} px screen in every language`, async ({ page }) => {
    await page.setViewportSize({ width, height: 740 });
    await page.goto('/#yzygiderlik');
    for (const code of ['TK', 'RU', 'EN']) {
      await page.getByRole('button', { name: new RegExp(`^${code}`) }).click();
      await expect(page.getByRole('navigation').getByRole('link').nth(3)).toHaveAttribute('aria-current', 'page');
      const modes = page.locator('main > [role="group"]').first().locator('[aria-pressed]');
      await modes.first().click();
      expect(await problemsOnScreen(page), `${code}, task`).toEqual([]);
      for (let task = 0; task < 8; task++) {
        await page.locator('.choices button').first().click();
        expect(await problemsOnScreen(page), `${code}, answered`).toEqual([]);
        await page.locator('.panel .actions button').click();
        expect(await problemsOnScreen(page), `${code}, next task`).toEqual([]);
      }
      await modes.nth(1).click();
      for (const example of ['ratio', 'jumps', 'growing']) {
        await page.locator('main select').selectOption(example);
        expect(await problemsOnScreen(page), `${code}, free, ${example}`).toEqual([]);
      }
      await page.locator('main .formula-text').first().fill('n +* 1');
      expect(await problemsOnScreen(page), `${code}, free, a formula that cannot be read`).toEqual([]);
      await page.locator('.worksheets .turn').click();
      expect(await problemsOnScreen(page), `${code}, the answer sheet`).toEqual([]);
      await page.locator('.worksheets .turn').click();
    }
  });
}

for (const width of [360, 720, 1280]) {
  test(`the Ähtimallyk page fits a ${width} px screen in every language`, async ({ page }) => {
    await page.setViewportSize({ width, height: 740 });
    await page.goto('/#ahtimallyk');
    for (const code of ['TK', 'RU', 'EN']) {
      await page.getByRole('button', { name: new RegExp(`^${code}`) }).click();
      await expect(page.getByRole('navigation').getByRole('link').nth(4)).toHaveAttribute('aria-current', 'page');
      const modes = page.locator('main .modes').first().locator('button');
      await modes.first().click();
      for (let task = 0; task < 8; task++) {
        await page.locator('.choices button').first().click();
        expect(await problemsOnScreen(page), `${code}, answered`).toEqual([]);
        await page.locator('.panel .actions button').click();
        expect(await problemsOnScreen(page), `${code}, next task`).toEqual([]);
      }
      await modes.nth(1).click();
      for (const thing of [0, 1]) {
        await page.locator('main .modes').nth(1).locator('button').nth(thing).click();
        for (let count = 0; count < 3; count++) {
          await page.locator('main .modes').nth(2).locator('button').nth(count).click();
          await page.locator('.throws button').nth(3).click();
          const events = await page.locator('main select option').evaluateAll((all) => all.map((option) => (option as HTMLOptionElement).value));
          for (const event of events) {
            await page.locator('main select').selectOption(event);
            expect(await problemsOnScreen(page), `${code}, ${thing ? 'coins' : 'dice'} ${count + 1}, ${event}`).toEqual([]);
          }
        }
      }
      await page.locator('.worksheets .turn').click();
      expect(await problemsOnScreen(page), `${code}, the answer sheet`).toEqual([]);
      await page.locator('.worksheets .turn').click();
    }
  });
}

test('each page has a short description for search, in the language chosen', async ({ page }) => {
  const description = page.locator('meta[name="description"]');
  await page.goto('/');
  await expect(description).toHaveAttribute('content', /^Alty gural/);
  await page.goto('/#ahtimallyk');
  await expect(description).toHaveAttribute('content', /^Oýun kublaryny/);
  await page.getByRole('button', { name: /^EN,/ }).click();
  await expect(description).toHaveAttribute('content', /dice/i);
});

test('a book is marked with its own language, so a screen reader reads its title right', async ({ page }) => {
  await page.goto('/#kesik');
  await page.getByRole('button', { name: /^EN,/ }).click();
  await expect(page.locator('a[href="https://kitaphana.net/book/577"]').first()).toHaveAttribute('lang', 'tk');
  await expect(page.locator('a[href*="mccme.ru"]').first()).toHaveAttribute('lang', 'ru');
});
