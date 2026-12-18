import { expect, test } from '@playwright/test';
import { point } from './stage';

const h1 = (page: import('@playwright/test').Page) =>
  page.getByRole('heading', { level: 1 });

test('opens Kesik 3D first, and Matrisa 3D from the menu', async ({ page }) => {
  await page.goto('/');
  await expect(point(page, 'P')).toBeVisible();
  await page.getByRole('link', { name: 'Matrisa 3D' }).click();
  await expect(page).toHaveURL(/#matrisa$/);
  await expect(h1(page)).toHaveText('Matrisa 3D');
  await expect(page).toHaveTitle(/^Matrisa 3D/);
  await page.goBack();
  await expect(point(page, 'P')).toBeVisible();
});

test('opens the address it is given and remembers the last tool', async ({ page }) => {
  await page.goto('/#matrisa');
  await expect(h1(page)).toHaveText('Matrisa 3D');
  await page.goto('/');
  await expect(h1(page)).toHaveText('Matrisa 3D');
  await page.goto('/#abc');
  await expect(h1(page)).toHaveText('Matrisa 3D');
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
  await page.getByRole('link', { name: 'Matrisa 3D' }).click();
  await expect(h1(page)).toHaveText('Matrisa 3D');
});

test('the menu is reachable by keyboard and says where you are', async ({ page }) => {
  await page.goto('/#matrisa');
  await expect(page.getByRole('link', { name: 'Matrisa 3D' })).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('link', { name: 'Kesik 3D' })).not.toHaveAttribute('aria-current');
  await page.getByRole('link', { name: 'Kesik 3D' }).focus();
  await page.keyboard.press('Enter');
  await expect(point(page, 'P')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Kesik 3D' })).toHaveAttribute('aria-current', 'page');
  // The page is rebuilt, but the keyboard stays where it was.
  await expect(page.getByRole('link', { name: 'Kesik 3D' })).toBeFocused();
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
