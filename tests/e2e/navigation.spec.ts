import { expect, test } from '@playwright/test';
import { point } from './stage';

const h1 = (page: import('@playwright/test').Page) =>
  page.getByRole('heading', { level: 1 });

test('opens Kesik 3D first, and Matrisa 3D from the menu', async ({ page }) => {
  await page.goto('/');
  await expect(point(page, 'P')).toBeVisible();
  await page.getByRole('link', { name: 'Matrisa' }).click();
  await expect(page).toHaveURL(/#matrisa$/);
  await expect(h1(page)).toHaveText('Matrisa giňişligi nähili üýtgedýär');
  await expect(page).toHaveTitle('Matrisa: matrisa giňişligi nähili üýtgedýär — Math 3D');
  await page.goBack();
  await expect(point(page, 'P')).toBeVisible();
});

test('opens the address it is given and remembers the last tool', async ({ page }) => {
  await page.goto('/#matrisa');
  await expect(h1(page)).toHaveText('Matrisa giňişligi nähili üýtgedýär');
  await page.goto('/');
  await expect(h1(page)).toHaveText('Matrisa giňişligi nähili üýtgedýär');
  await page.goto('/#abc');
  await expect(h1(page)).toHaveText('Matrisa giňişligi nähili üýtgedýär');
});

test('the menu works when storage is blocked', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('blocked', 'SecurityError');
      },
    });
  });
  await page.goto('/');
  await page.getByRole('link', { name: 'Matrisa' }).click();
  await expect(h1(page)).toHaveText('Matrisa giňişligi nähili üýtgedýär');
});

test('the menu is reachable by keyboard and says where you are', async ({ page }) => {
  await page.goto('/#matrisa');
  await expect(page.getByRole('link', { name: 'Matrisa' })).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('link', { name: 'Kesik' })).not.toHaveAttribute('aria-current');
  await page.getByRole('link', { name: 'Kesik' }).focus();
  await page.keyboard.press('Enter');
  await expect(point(page, 'P')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Kesik' })).toHaveAttribute('aria-current', 'page');
  // The page is rebuilt, but the keyboard stays where it was.
  await expect(page.getByRole('link', { name: 'Kesik' })).toBeFocused();
});

test('both tools carry the same header', async ({ page }) => {
  for (const address of ['/#kesik', '/#matrisa']) {
    await page.goto(address);
    const header = page.locator('header').first();
    await expect(header.getByText('Math 3D', { exact: true })).toBeVisible();
    await expect(header.getByRole('navigation')).toBeVisible();
    await expect(header.getByRole('group')).toBeVisible();
  }
});

test('names the tools in the reader’s language, without repeating 3D', async ({ page }) => {
  const names = {
    RU: ['Сечения', 'Матрицы', 'Функции'],
    EN: ['Cross-sections', 'Matrices', 'Functions'],
    TK: ['Kesik', 'Matrisa', 'Funksiýa'],
  };
  const headings = { RU: 'Как матрица меняет пространство', EN: 'How a matrix changes space', TK: 'Matrisa giňişligi nähili üýtgedýär' };
  await page.goto('/#matrisa');
  for (const [code, [kesik, matrisa, funksiya]] of Object.entries(names)) {
    await page.getByRole('button', { name: new RegExp(`^${code}`) }).click();
    const menu = page.getByRole('navigation');
    await expect(menu.getByRole('link')).toHaveText([kesik ?? '', matrisa ?? '', funksiya ?? '']);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(headings[code as keyof typeof headings]);
    await expect(page).toHaveTitle(new RegExp(`^${matrisa}: .* — Math 3D$`));
  }
  await expect(page.locator('header')).not.toContainText('Kesik 3D');
});

test('Back leaves the keyboard focus alone when it was not on the menu', async ({ page }) => {
  await page.goto('/#kesik');
  await page.goto('/#matrisa');
  await expect(h1(page)).toHaveText('Matrisa giňişligi nähili üýtgedýär');
  await page.goBack();
  await expect(point(page, 'P')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Kesik' })).not.toBeFocused();
});
