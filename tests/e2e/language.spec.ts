import { expect, test } from '@playwright/test';

const heading = {
  tk: 'Jisimi kes, içini gör',
  ru: 'Разрежь тело и загляни внутрь',
  en: 'Cut a solid and look inside',
};

test('opens in Turkmen', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading.tk);
  await expect(page.locator('html')).toHaveAttribute('lang', 'tk');
});

test('switches to Russian and remembers it', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /^RU/ }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading.ru);
  await expect(page).toHaveTitle(/рассеки тело/);
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading.ru);
  await expect(page.locator('html')).toHaveAttribute('lang', 'ru');
});

test('works from the keyboard', async ({ page }) => {
  await page.goto('/');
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
  await page.goto('/');
  await page.getByRole('button', { name: /^EN/ }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(heading.en);
});

test('fits a 360 px phone in every language', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/');
  for (const code of ['TK', 'RU', 'EN']) {
    await page.getByRole('button', { name: new RegExp(`^${code}`) }).click();
    expect(await page.evaluate(() => document.documentElement.scrollWidth), code).toBe(360);
  }
});

test('asks no other host for anything, and the font loads', async ({ page, baseURL }) => {
  const foreign: string[] = [];
  page.on('request', (request) => {
    if (!request.url().startsWith(baseURL ?? '')) foreign.push(request.url());
  });
  await page.goto('/');
  await page.getByRole('button', { name: /^RU/ }).click();
  await page.evaluate(() => document.fonts.ready);
  for (const sample of ['a', 'ň', 'Ж']) {
    expect(await page.evaluate((s) => document.fonts.check('700 20px Geologica', s), sample)).toBe(true);
  }
  expect(foreign).toEqual([]);
});
