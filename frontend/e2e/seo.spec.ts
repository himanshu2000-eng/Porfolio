import { expect, test } from '@playwright/test';

test('public routes expose distinct metadata and structured profile data', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('Himanshu Gondaliya | Python Backend & Product Engineer');
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    'content',
    /Python Backend & Product Engineer/,
  );
  const profile = await page.locator('script[type="application/ld+json"]').textContent();
  expect(JSON.parse(profile ?? '{}').sameAs).toContain('https://github.com/himanshu2000-eng');

  await page.getByRole('link', { name: 'Engineering Lab', exact: true }).first().click();
  await expect(page).toHaveTitle('Engineering Lab | Himanshu Gondaliya');
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
    'content',
    'Engineering Lab | Himanshu Gondaliya',
  );
});

test('unapproved case study drafts stay out of indexing', async ({ page }) => {
  await page.goto('/work/fuel-station-erp');
  await expect(page).toHaveTitle(/Case Study Draft/);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex,follow');
});
