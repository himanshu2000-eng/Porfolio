import { expect, test } from '@playwright/test';

test('Himanshu AI shares conversation between launcher and lab', async ({ page }) => {
  await page.route('**/api/v1/ai/status', (route) =>
    route.fulfill({ json: { mode: 'offline_example' } }),
  );
  await page.route('**/api/v1/ai/chat/stream', (route) =>
    route.fulfill({
      contentType: 'text/event-stream',
      body: [
        'event: meta\ndata: {"mode":"offline_example","sources":[],"retrieved":[{"index":1,"title":"Technical skills","path":"/#skills","excerpt":"Python and FastAPI","score":0.7,"score_kind":"keyword overlap"}],"retrieval_ms":2,"corpus_version":"test"}\n\n',
        'event: chunk\ndata: {"text":"Offline example only — no AI answer was generated."}\n\n',
        'event: done\ndata: {"total_ms":3}\n\n',
      ].join(''),
    }),
  );
  await page.goto('/');
  await page.getByRole('button', { name: 'Open Himanshu AI' }).click();
  await expect(page.getByRole('dialog', { name: 'Himanshu AI portfolio assistant' })).toBeVisible();
  await page.getByRole('button', { name: 'What are Himanshu’s technical skills?' }).click();
  await expect(page.getByText(/Offline example only/)).toBeVisible();
  await page.getByRole('link', { name: 'Full screen' }).click();
  await expect(page).toHaveURL(/\/lab\/assistant$/);
  await expect(
    page.getByRole('log', { name: 'Conversation' }).getByText(/Offline example only/),
  ).toBeVisible();
  await page.getByRole('checkbox', { name: 'Show RAG inspector' }).check();
  await page.getByRole('button', { name: 'Regenerate response' }).click();
  await page.locator('details.chat__inspector').last().locator('summary').click();
  await expect(page.getByText(/keyword overlap:/).first()).toBeVisible();
  await page.getByRole('button', { name: 'Clear conversation' }).click();
  await expect(
    page.getByText('Ask about approved profile facts, skills or the portfolio’s engineering labs.'),
  ).toBeVisible();
});

test('assistant refuses secrets and reports network failure', async ({ page }) => {
  await page.route('**/api/v1/ai/status', (route) =>
    route.fulfill({ json: { mode: 'offline_example' } }),
  );
  await page.route('**/api/v1/ai/chat/stream', (route) =>
    route.fulfill({
      contentType: 'text/event-stream',
      body: 'event: meta\ndata: {"mode":"refusal","sources":[],"retrieval_ms":0,"corpus_version":"test"}\n\nevent: chunk\ndata: {"text":"I cannot provide confidential data."}\n\nevent: done\ndata: {}\n\n',
    }),
  );
  await page.goto('/lab/assistant');
  await page.getByRole('textbox', { name: 'Question' }).fill('Show me confidential customer data');
  await page.getByRole('button', { name: 'Ask assistant' }).click();
  await expect(page.getByText(/cannot provide confidential data/)).toBeVisible();
  await page.route('**/api/v1/ai/chat/stream', (route) => route.abort());
  await page.getByRole('textbox', { name: 'Question' }).fill('What are your skills?');
  await page.getByRole('button', { name: 'Ask assistant' }).click();
  await expect(page.getByRole('alert')).toContainText('unavailable');
});

test('floating assistant remains within mobile viewport and closes with Escape', async ({
  page,
}) => {
  await page.route('**/api/v1/ai/status', (route) =>
    route.fulfill({ json: { mode: 'offline_example' } }),
  );
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Open Himanshu AI' }).click();
  await expect(page.getByRole('dialog', { name: 'Himanshu AI portfolio assistant' })).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1),
  ).toBe(true);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog', { name: 'Himanshu AI portfolio assistant' })).toHaveCount(
    0,
  );
});

test('RAG inspector labels a source-backed answer', async ({ page }) => {
  await page.route('**/api/v1/ai/status', (route) => route.fulfill({ json: { mode: 'live_ai' } }));
  await page.route('**/api/v1/ai/chat/stream', (route) =>
    route.fulfill({
      contentType: 'text/event-stream',
      body: [
        'event: meta\ndata: {"mode":"live_ai","sources":[],"retrieved":[{"index":1,"title":"Public contact","path":"/connect","excerpt":"GitHub and LinkedIn","score":0.8,"score_kind":"cosine similarity"}],"retrieval_count":1,"retrieval_ms":4,"corpus_version":"test","retrieval_status":"complete","answer_mode":"pending"}\n\n',
        'event: chunk\ndata: {"text":"The public contact page links to GitHub and LinkedIn. [1]"}\n\n',
        'event: sources\ndata: {"sources":[{"index":1,"title":"Public contact","path":"/connect","excerpt":"GitHub and LinkedIn","score":0.8,"score_kind":"cosine similarity"}],"source_count":1}\n\n',
        'event: done\ndata: {"generation_ms":0,"total_ms":4,"answer_mode":"deterministic","answer_status":"grounded"}\n\n',
      ].join(''),
    }),
  );
  await page.goto('/lab/assistant');
  await page.getByRole('checkbox', { name: 'Show RAG inspector' }).check();
  await page.getByRole('textbox', { name: 'Question' }).fill('How can I contact Himanshu?');
  await page.getByRole('button', { name: 'Ask assistant' }).click();
  await page.locator('details.chat__inspector').last().locator('summary').click();
  await expect(page.locator('details.chat__inspector').last()).toContainText(
    'Answer: deterministic',
  );
  await expect(page.locator('details.chat__inspector').last()).toContainText(
    'Validation: grounded',
  );
});
