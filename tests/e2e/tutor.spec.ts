import { expect, test, type Page, type Route } from '@playwright/test';

interface Sent {
  language: string;
  tool: string;
  task: string;
  answer: string;
  steps: string[];
  guess: string | null;
  turns: { role: string; text: string }[];
}

/** Stands in for the tutor's server: keeps what it was sent and answers as told. */
async function fakeTutor(page: Page, reply: (sent: Sent) => { status: number; body: unknown } = () => ({ status: 200, body: { text: 'Ilki det A tap.' } })) {
  const sent: Sent[] = [];
  await page.route('**/tutor-test/tutor', async (route: Route) => {
    const body = route.request().postDataJSON() as Sent;
    sent.push(body);
    const { status, body: answer } = reply(body);
    await route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(answer) });
  });
  return sent;
}

const tutor = (page: Page) => page.locator('main .panel details.tutor');

test('the tutor says it is an AI, and hints before the guess with the task, answer and solution sent along', async ({ page }) => {
  const sent = await fakeTutor(page);
  await page.goto('/#matrisa');
  await tutor(page).getByText('AI mugallymdan sora').click();
  await expect(tutor(page).getByText('emeli aň (AI) jogap berýär')).toBeVisible();
  await tutor(page).getByRole('button', { name: 'Nireden başlamaly?' }).click();
  await expect(tutor(page).locator('.turn-tutor')).toHaveText(/Ilki det A tap\./);
  expect(sent).toHaveLength(1);
  const [first] = sent;
  expect(first).toMatchObject({ language: 'tk', tool: 'matrisa', guess: null, turns: [{ role: 'student', text: 'Nireden başlamaly?' }] });
  expect(first!.task).toMatch(/A = \[.*\]/);
  expect(first!.steps.length).toBeGreaterThan(0);

  // The talk goes on, and after the guess the tutor is told what was chosen.
  await page.locator('main .panel .choices button').first().click();
  await tutor(page).getByRole('textbox', { name: 'Soragyň' }).fill('Näme üçin?');
  await tutor(page).getByRole('button', { name: 'Sora' }).click();
  await expect(tutor(page).locator('.turn-tutor')).toHaveCount(2);
  expect(sent[1]!.guess).not.toBeNull();
  expect(sent[1]!.turns.map((turn) => turn.role)).toEqual(['student', 'tutor', 'student']);
});

test('a new task starts a new talk', async ({ page }) => {
  await fakeTutor(page);
  await page.goto('/#yzygiderlik');
  await tutor(page).getByText('AI mugallymdan sora').click();
  await tutor(page).getByRole('button', { name: 'Nireden başlamaly?' }).click();
  await expect(tutor(page).locator('.turn-tutor')).toHaveCount(1);
  await page.locator('main .panel .choices button').first().click();
  await page.getByRole('button', { name: 'Täze ýumuş' }).click();
  await expect(page.locator('.tutor .talk')).toHaveCount(0);
});

test('when the tutor cannot answer, the page says so and the task goes on', async ({ page }) => {
  await fakeTutor(page, () => ({ status: 502, body: { error: 'failed' } }));
  await page.goto('/#ahtimallyk');
  await tutor(page).getByText('AI mugallymdan sora').click();
  await tutor(page).getByRole('button', { name: 'Nireden başlamaly?' }).click();
  await expect(tutor(page).getByRole('status')).toHaveText('AI mugallym häzir jogap berip bilmedi. Biraz soňra ýene sora.');
  await expect(page.locator('main .panel .choices button').first()).toBeEnabled();
});

test('when the day\'s free allocation is used up, the page says when the tutor is back', async ({ page }) => {
  await fakeTutor(page, () => ({ status: 429, body: { error: 'limit' } }));
  await page.goto('/#ahtimallyk');
  await tutor(page).getByText('AI mugallymdan sora').click();
  await tutor(page).getByRole('button', { name: 'Nireden başlamaly?' }).click();
  await expect(tutor(page).getByRole('status')).toHaveText(
    'AI mugallymyň bu günki mugt çägi doldy. Ol Aşgabat wagty bilen 05:00-dan soň ýene jogap berer; ýumuşy özüň dowam etdir.',
  );
});

test('every tool has the tutor, Kesik with the solid and its three points', async ({ page }) => {
  const sent = await fakeTutor(page);
  for (const tool of ['kesik', 'matrisa', 'funksiya', 'yzygiderlik', 'ahtimallyk', 'aylanma']) {
    await page.goto('about:blank');
    await page.goto(`/#${tool}`);
    await expect(tutor(page)).toHaveCount(1);
  }
  // Aýlanma tells the tutor the solid and the plane, as the task gives them.
  const given = (await page.locator('main .panel .given').textContent()) ?? '';
  await tutor(page).getByText('AI mugallymdan sora').click();
  await tutor(page).getByRole('button', { name: 'Nireden başlamaly?' }).click();
  await expect(tutor(page).locator('.turn-tutor')).toHaveCount(1);
  expect(sent.at(-1)).toMatchObject({ tool: 'aylanma' });
  expect(sent.at(-1)!.task).toContain(given);
  await page.goto('about:blank');
  await page.goto('/#kesik');
  await tutor(page).getByText('AI mugallymdan sora').click();
  await tutor(page).getByRole('button', { name: 'Nireden başlamaly?' }).click();
  await expect(tutor(page).locator('.turn-tutor')).toHaveCount(1);
  expect(sent.at(-1)!.task).toMatch(/P .*\n.*Q .*\n.*R /s);
  expect(sent.at(-1)!.answer).toMatch(/burçluk$/);
});
