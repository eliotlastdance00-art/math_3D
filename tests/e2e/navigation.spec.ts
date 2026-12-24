import { expect, test } from '@playwright/test';
import { point } from './stage';

const h1 = (page: import('@playwright/test').Page) =>
  page.getByRole('heading', { level: 1 });

const menu = (page: import('@playwright/test').Page) => page.getByRole('navigation');

test('opens the start page first, a tool from its list, and Back returns', async ({ page }) => {
  await page.goto('/');
  await expect(h1(page)).toHaveText('Matematikany gör: ilki çakla, soň barla');
  await expect(page).toHaveTitle('Math 3D: Matematikany gör: ilki çakla, soň barla');
  await expect(page.locator('.tool-entry')).toHaveCount(6);
  await page.locator('main').getByRole('link', { name: 'Matrisa' }).click();
  await expect(page).toHaveURL(/#matrisa$/);
  await expect(h1(page)).toHaveText('Matrisa giňişligi nähili üýtgedýär');
  await expect(page).toHaveTitle('Matrisa: matrisa giňişligi nähili üýtgedýär — Math 3D');
  expect(await page.evaluate(() => scrollY)).toBe(0);
  await page.goBack();
  await expect(h1(page)).toHaveText('Matematikany gör: ilki çakla, soň barla');
});

test('the site name leads back to the start page, which has no hash in its address', async ({ page }) => {
  await page.goto('/#kesik');
  await expect(point(page, 'P')).toBeVisible();
  await page.getByRole('link', { name: 'Math 3D' }).click();
  await expect(h1(page)).toHaveText('Matematikany gör: ilki çakla, soň barla');
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole('link', { name: 'Math 3D' })).toHaveAttribute('aria-current', 'page');
});

test('opens the address it is given; the start page marks the tool opened last', async ({ page }) => {
  await page.goto('/#yzygiderlik');
  await expect(h1(page)).toHaveText('Yzygiderligiň predeli');
  await page.goto('/');
  await expect(page.locator('.tool-entry').filter({ hasText: 'Yzygiderlik' }).getByText('Soňky açylan')).toBeVisible();
  await expect(page.getByText('Soňky açylan')).toHaveCount(1);
  await page.goto('/#abc');
  await expect(h1(page)).toHaveText('Matematikany gör: ilki çakla, soň barla');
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
  await expect(page.getByText('Soňky açylan')).toHaveCount(0);
  await menu(page).getByRole('link', { name: 'Matrisa' }).click();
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
  await page.getByRole('link', { name: 'Math 3D' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('link', { name: 'Math 3D' })).toBeFocused();
});

test('every row of the start page opens its tool, also from the keyboard', async ({ page }) => {
  await page.goto('/');
  const row = page.locator('.tool-entry').filter({ hasText: 'Ähtimallyk' });
  // The whole row is the link: a click on its text, away from the name, still opens the tool.
  await row.click({ position: { x: 200, y: 70 } });
  await expect(page).toHaveURL(/#ahtimallyk$/);
  await page.goBack();
  await page.locator('main').getByRole('link', { name: 'Funksiýa' }).focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#funksiya$/);
  await expect(menu(page).getByRole('link', { name: 'Funksiýa' })).toBeFocused();
});

test('the start page and the tools carry the same header', async ({ page }) => {
  for (const address of ['/', '/#kesik', '/#matrisa']) {
    await page.goto(address);
    const header = page.locator('header').first();
    await expect(header.getByRole('link', { name: 'Math 3D' })).toBeVisible();
    await expect(header.getByRole('navigation')).toBeVisible();
    await expect(header.getByRole('group')).toBeVisible();
  }
});

test('names the tools in the reader’s language, without repeating 3D', async ({ page }) => {
  const names = {
    RU: ['Сечения', 'Матрицы', 'Функции', 'Последовательности', 'Вероятность', 'Тела вращения'],
    EN: ['Cross-sections', 'Matrices', 'Functions', 'Sequences', 'Probability', 'Solids of revolution'],
    TK: ['Kesik', 'Matrisa', 'Funksiýa', 'Yzygiderlik', 'Ähtimallyk', 'Aýlanma'],
  };
  const headings = { RU: 'Как матрица меняет пространство', EN: 'How a matrix changes space', TK: 'Matrisa giňişligi nähili üýtgedýär' };
  await page.goto('/#matrisa');
  for (const [code, list] of Object.entries(names)) {
    await page.getByRole('button', { name: new RegExp(`^${code}`) }).click();
    const menu = page.getByRole('navigation');
    await expect(menu.getByRole('link')).toHaveText(list);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(headings[code as keyof typeof headings]);
    await expect(page).toHaveTitle(new RegExp(`^${list[1]}: .* — Math 3D$`));
  }
  await expect(page.locator('header')).not.toContainText('Kesik 3D');
});

for (const width of [360, 800, 1000, 1200, 1280, 1500, 1920]) {
  test(`the menu does not run into the languages on a ${width} px screen`, async ({ page }) => {
    await page.setViewportSize({ width, height: 740 });
    await page.goto('/#ahtimallyk');
    for (const code of ['TK', 'RU', 'EN']) {
      await page.getByRole('button', { name: new RegExp(`^${code}`) }).click();
      const overlaps = await page.evaluate(() => {
        const boxes = (selector: string) => [...document.querySelectorAll(selector)].map((element) => element.getBoundingClientRect());
        const buttons = boxes('.site-header .languages button');
        const links = boxes('.site-header .tools a');
        const meet = (a: DOMRect, b: DOMRect) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
        const intoLanguages = links.filter((a) => buttons.some((b) => meet(a, b))).length;
        const intoEachOther = links.filter((a, i) => links.some((b, j) => i !== j && meet(a, b))).length;
        // A link squeezed below its own text runs into the next one without overlapping its box.
        const squeezed = [...document.querySelectorAll('.site-header .tools a')].filter((a) => a.scrollWidth > a.clientWidth + 1).length;
        // On a phone the menu scrolls sideways, so links past the edge are expected.
        return intoLanguages + intoEachOther + squeezed;
      });
      expect(overlaps, code).toBe(0);
    }
  });
}

test('the sixth tool opens from the start page and from the menu', async ({ page }) => {
  await page.goto('/');
  await page.locator('main').getByRole('link', { name: 'Aýlanma' }).click();
  await expect(page).toHaveURL(/#aylanma$/);
  await expect(h1(page)).toHaveText('Konusy, silindri ýa-da şary tekizlik bilen kesseň, nähili egri çykýar?');
  await expect(page).toHaveTitle('Aýlanma jisimler: tekizlik bilen kesik — Math 3D');
  await page.goto('/#kesik');
  await menu(page).getByRole('link', { name: 'Aýlanma' }).click();
  await expect(page).toHaveURL(/#aylanma$/);
  await expect(menu(page).getByRole('link', { name: 'Aýlanma' })).toHaveAttribute('aria-current', 'page');
});

test('Back leaves the keyboard focus alone when it was not on the menu', async ({ page }) => {
  await page.goto('/#kesik');
  await page.goto('/#matrisa');
  await expect(h1(page)).toHaveText('Matrisa giňişligi nähili üýtgedýär');
  await page.goBack();
  await expect(point(page, 'P')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Kesik' })).not.toBeFocused();
});
