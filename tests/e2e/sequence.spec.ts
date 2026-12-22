import { expect, test, type Page } from '@playwright/test';

const readout = (page: Page) => page.locator('main .readout');
const examples = (page: Page) => page.getByRole('combobox', { name: 'Taýýar mysallar' });
const sequence = (page: Page) => page.getByRole('textbox', { name: 'Yzygiderligiň umumy agzasy xₙ' });
const limit = (page: Page) => page.getByRole('textbox', { name: 'Barlanýan predel a' });
const epsilon = (page: Page, value: string) => page.getByRole('button', { name: `ε = ${value}`, exact: true });
const outside = (page: Page) => page.locator('.sequence-graph circle.outside');

const openFree = (page: Page) => page.getByRole('button', { name: 'Erkin', exact: true }).click();

/** Free mode goes on from the task's sequence: these tests start from 1 + 1/n. */
const startFromFirst = (page: Page) => examples(page).selectOption('book');

test.beforeEach(async ({ page }) => {
  await page.goto('/#yzygiderlik');
  await openFree(page);
});

test('opens from the menu with the book’s first example', async ({ page }) => {
  await page.goto('/#kesik');
  await page.getByRole('navigation').getByRole('link', { name: 'Yzygiderlik' }).click();
  await expect(page).toHaveURL(/#yzygiderlik$/);
  await expect(page).toHaveTitle('Yzygiderlik: yzygiderligiň predeli — Math 3D');
  await openFree(page);
  await startFromFirst(page);
  await expect(sequence(page)).toHaveValue('1 + 1/n');
  await expect(limit(page)).toHaveValue('1');
  await expect(page.getByText('Bu yzygiderligiň predeli: 1.')).toBeVisible();
});

test('gives the book’s n₀: 10 for ε = 0,1 and 100 for ε = 0,01', async ({ page }) => {
  await startFromFirst(page);
  await expect(readout(page)).toHaveText(
    'n > n₀ = 10 bolanda ähli barlanan agzalar a-nyň ε etrabynda: |xₙ − a| < ε. Etrabyň daşynda 10 agza bar.',
  );
  await expect(outside(page)).toHaveCount(10);
  await expect(page.locator('.sequence-graph .n0 text')).toHaveText('n₀ = 10');
  await epsilon(page, '0,01').click();
  await expect(readout(page)).toContainText('n > n₀ = 100 bolanda');
  // The graph widens to bring n₀ into sight.
  await expect(outside(page)).toHaveCount(100);
});

test('a number that is not the limit, and a sequence with none, do not settle', async ({ page }) => {
  await startFromFirst(page);
  await limit(page).fill('1.5');
  await expect(readout(page)).toHaveText(/^n ≤ 1000 aralygynda etrapdan çykýan agzalar gutarmaýar/);
  await examples(page).selectOption('cosine');
  await expect(page.getByText('Bu yzygiderligiň predeli ýok, ol dargaýan.', { exact: false })).toBeVisible();
  await limit(page).fill('1');
  await expect(readout(page)).toContainText('gutarmaýar');
  await expect(page.getByText(/yzygiderlik monoton däl/)).toBeVisible();
});

test('the book’s second example tends to 5/6, and e is reached from below', async ({ page }) => {
  await examples(page).selectOption('ratio');
  await expect(limit(page)).toHaveValue('5/6');
  await expect(readout(page)).toContainText('n > n₀ =');
  await examples(page).selectOption('e');
  await expect(limit(page)).toHaveValue('e');
  await expect(page.getByText(/agzalarda yzygiderlik artýan/)).toBeVisible();
});

test('a typed sequence and limit are read; what cannot be read is marked and changes nothing', async ({ page }) => {
  await sequence(page).fill('2 - 3/n');
  await expect(examples(page)).toHaveValue('own');
  await limit(page).fill('2');
  await expect(readout(page)).toContainText('n > n₀ = 30 bolanda');
  await sequence(page).fill('x + 1');
  await expect(sequence(page)).toHaveAttribute('aria-invalid', 'true');
  await expect(readout(page)).toContainText('n > n₀ = 30 bolanda');
  await limit(page).fill('2,,');
  await expect(limit(page)).toHaveAttribute('aria-invalid', 'true');
});
