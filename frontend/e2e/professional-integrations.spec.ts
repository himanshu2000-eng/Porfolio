import { expect, test } from '@playwright/test';
import { resolve } from 'node:path';

const screenshotDir = resolve(__dirname, '../../docs/reports/screenshots');
const githubFixture = {
  state: 'fresh',
  profile_url: 'https://github.com/himanshu2000-eng',
  featured_selection: 'Three most recently updated public repositories',
  fetched_at: '2026-12-11T10:00:00',
  repositories: [
    {
      name: 'public-example',
      url: 'https://github.com/himanshu2000-eng/public-example',
      description: 'A public example repository',
      language: 'Python',
      updated_at: '2026-12-11T10:00:00Z',
      featured: true,
    },
  ],
};

test('GitHub page shows sanitized public repository data and verified profile', async ({
  page,
}) => {
  await page.route('**/api/v1/integrations/github', (route) =>
    route.fulfill({ status: 200, json: githubFixture }),
  );
  await page.goto('/github');
  await expect(page.getByRole('link', { name: 'Open GitHub profile' })).toHaveAttribute(
    'href',
    'https://github.com/himanshu2000-eng',
  );
  await expect(page.getByRole('link', { name: 'public-example ↗' })).toHaveCount(2);
  await expect(page.getByText('A public example repository')).toHaveCount(2);
  await expect(page.getByText('Updated 2026-12-11')).toHaveCount(2);
  await expect(page.getByText(/selected automatically/)).toBeVisible();
  await page.screenshot({
    path: resolve(screenshotDir, 'phase-11-github-desktop.png'),
    fullPage: true,
    animations: 'disabled',
  });
});

test('GitHub unavailable state keeps public profile link', async ({ page }) => {
  await page.route('**/api/v1/integrations/github', (route) => route.abort());
  await page.goto('/github');
  await expect(page.getByText('Repository data is temporarily unavailable.')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Open GitHub profile' })).toBeVisible();
});

test('contact shows approved profiles and delivery-unavailable state', async ({ page }) => {
  await page.goto('/connect');
  await expect(page.getByRole('link', { name: 'LinkedIn profile' })).toHaveAttribute(
    'href',
    'https://in.linkedin.com/in/himanshu-gondaliya-b11ba335a',
  );
  await expect(page.getByText(/approved resume PDF has not been supplied/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Send message' })).toBeDisabled();
  await expect(page.getByText(/Email delivery is not configured/)).toBeVisible();
  await page.screenshot({
    path: resolve(screenshotDir, 'phase-11-connect-desktop.png'),
    fullPage: true,
    animations: 'disabled',
  });
});

test('contact only reports success for confirmed provider acceptance', async ({ page }) => {
  await page.route('**/api/v1/contact/status', (route) =>
    route.fulfill({ status: 200, json: { available: true } }),
  );
  let accepted = false;
  await page.route('**/api/v1/contact/submit', (route) =>
    route.fulfill(
      accepted
        ? { status: 200, json: { status: 'accepted' } }
        : { status: 502, json: { error: { message: 'Delivery failed' } } },
    ),
  );
  await page.goto('/connect');
  await page.getByLabel('Name').fill('Recruiter Example');
  await page.getByLabel('Email').fill('recruiter@example.com');
  await page.getByLabel('Subject').fill('Backend role');
  await page.getByLabel('Message').fill('I would like to discuss a backend engineering role.');
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(page.getByRole('alert')).toContainText('could not be delivered');
  await expect(page.getByText(/accepted by the email delivery provider/)).toHaveCount(0);
  accepted = true;
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(page.getByRole('status')).toContainText('accepted by the email delivery provider');
});

test('professional pages fit mobile viewport', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route('**/api/v1/integrations/github', (route) =>
    route.fulfill({ status: 200, json: githubFixture }),
  );
  for (const path of ['/github', '/connect']) {
    await page.goto(path);
    expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(
      false,
    );
  }
});
