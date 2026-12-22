import { expect, test, type Page } from '@playwright/test';
import { placeOf, point } from './stage';

const copy = (page: Page) => page.getByRole('button', { name: 'Ýumşuň salgysyny göçür' });
const panel = (page: Page) => page.locator('main .panel');
const places = (page: Page) => Promise.all(['P', 'Q', 'R'].map((name) => placeOf(page, name)));

test.beforeEach(async ({ context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
});

async function copied(page: Page): Promise<string> {
  await copy(page).click();
  await expect(page.getByRole('status').filter({ hasText: 'Salgy göçürildi' })).toBeVisible();
  return page.evaluate(() => navigator.clipboard.readText());
}

for (const tool of ['matrisa', 'funksiya', 'yzygiderlik']) {
  test(`a copied link brings the same ${tool} task to another student`, async ({ page, browser }) => {
    await page.goto(`/#${tool}`);
    const task = await panel(page).innerText();
    const link = await copied(page);
    expect(link).toMatch(new RegExp(`/#${tool}\\?task=[0-9a-z]{1,7}$`));

    const student = await browser.newPage();
    await student.goto(link);
    await expect(panel(student)).toHaveText(task.replace(/\s+/g, ' ').trim(), { useInnerText: true });
    // Moving on to a new task: the address no longer names the one that was sent.
    await student.locator('main .panel .choices button').first().click();
    await student.getByRole('button', { name: 'Täze ýumuş' }).click();
    await expect(student).toHaveURL(new RegExp(`#${tool}$`));
    await student.close();
  });
}

test('the first Ähtimallyk task needs no seed: its link is the tool’s own address', async ({ page }) => {
  await page.goto('/#ahtimallyk');
  expect(await copied(page)).toMatch(/\/#ahtimallyk$/);
  await page.locator('.choices button').first().click();
  await page.getByRole('button', { name: 'Täze ýumuş' }).click();
  const task = await panel(page).innerText();
  const link = await copied(page);
  expect(link).toMatch(/#ahtimallyk\?task=/);
  await page.goto('about:blank');
  await page.goto(link);
  await expect(panel(page)).toHaveText(task.replace(/\s+/g, ' ').trim(), { useInnerText: true });
});

test('a Kesik link brings the solid, its sizes and the three points', async ({ page }) => {
  await page.goto('/#kesik');
  // The first points are not a task: there is nothing to send yet.
  await expect(copy(page)).toHaveCount(0);
  await page.getByRole('button', { name: 'Parallelepiped' }).click();
  await page.getByRole('button', { name: 'üçburçluk' }).click();
  await page.getByRole('button', { name: 'Täze ýumuş' }).click();
  const where = await places(page);
  const link = await copied(page);
  expect(link).toMatch(/#kesik\?task=cuboid-\d+-\d+-\d+-[0-9a-z]+$/);

  await page.goto('about:blank');
  await page.goto(link);
  await expect(point(page, 'P')).toBeVisible();
  expect(await places(page)).toEqual(where);
  await expect(page.getByRole('button', { name: 'Parallelepiped' })).toHaveAttribute('aria-pressed', 'true');
  await expect(copy(page)).toBeVisible();
  // Other sizes are another task.
  await page.getByRole('group', { name: 'Ölçegler' }).getByRole('spinbutton').first().fill('9');
  await expect(copy(page)).toHaveCount(0);
  await expect(page).toHaveURL(/#kesik$/);
});

test('another task’s link opened in the same tab starts the tool again with it', async ({ page }) => {
  await page.goto('/#matrisa');
  const before = await panel(page).innerText();
  let link = await copied(page);
  for (let i = 0; i < 20 && (await panel(page).innerText()) === before; i++) {
    await page.locator('main .panel .choices button').first().click();
    await page.getByRole('button', { name: 'Täze ýumuş' }).click();
  }
  const other = await panel(page).innerText();
  link = link.slice(link.indexOf('#'));
  await page.evaluate((hash) => (location.hash = hash), link);
  await expect(panel(page)).not.toHaveText(other.replace(/\s+/g, ' ').trim(), { useInnerText: true });
  await expect(panel(page)).toHaveText(before.replace(/\s+/g, ' ').trim(), { useInnerText: true });
});

test('where the clipboard is refused, the link is there to copy by hand', async ({ page }) => {
  await page.addInitScript(() => {
    navigator.clipboard.writeText = () => Promise.reject(new DOMException('denied', 'NotAllowedError'));
  });
  await page.goto('/#yzygiderlik');
  await copy(page).click();
  await expect(page.getByRole('status').filter({ hasText: 'Göçürip bolmady' })).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Ýumşuň salgysy' })).toHaveValue(/#yzygiderlik\?task=/);
});

test('a link that cannot be read opens the tool as usual', async ({ page }) => {
  for (const hash of ['#matrisa?task=ABC', '#kesik?task=ball-6-1']) {
    await page.goto('about:blank');
    await page.goto(`/${hash}`);
    await expect(page.locator('main .panel')).toBeVisible();
  }
});
