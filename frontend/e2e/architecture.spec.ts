import { expect, test } from '@playwright/test';

const cases = [
  {
    slug: 'fuel-station-erp',
    system: 'System concept',
    workflow: 'Invoice processing concept',
    component: 'Accounting services',
  },
  {
    slug: 'cloakroom-communication-platform',
    system: 'System concept',
    workflow: 'Message delivery concept',
    component: 'WebSocket communication',
  },
  {
    slug: 'cloakroom-flutter-mobile',
    system: 'Mobile client concept',
    workflow: 'Calling lifecycle concept',
    component: 'State management',
  },
] as const;

for (const item of cases) {
  test(`${item.slug} diagrams are interactive and evidence-gated`, async ({ page }) => {
    await page.goto(`/work/${item.slug}`);
    const diagrams = page.locator('app-architecture-diagram');
    await expect(diagrams).toHaveCount(2);
    await expect(diagrams.first()).toContainText(item.system);
    await expect(diagrams.last()).toContainText(item.workflow);
    await expect(diagrams.first()).toContainText('Conceptual');
    await diagrams
      .first()
      .getByRole('button', { name: new RegExp(item.component) })
      .click();
    await expect(
      diagrams.first().getByRole('region', { name: `${item.component} details` }),
    ).toBeVisible();
    await diagrams
      .first()
      .getByRole('button', { name: `Zoom in ${item.system}` })
      .click();
    await expect(diagrams.first().getByLabel(`Zoom level for ${item.system}`)).toHaveText('125%');
    await diagrams.first().getByRole('button', { name: 'Reset' }).click();
    await expect(diagrams.first().getByLabel(`Zoom level for ${item.system}`)).toHaveText('100%');
    await diagrams.first().getByText('Accessible text description and flows').click();
    await expect(diagrams.first().getByText('Proposed flows')).toBeVisible();
    await expect(page.getByText('No approved screenshots supplied')).toBeVisible();
  });
}

test('mobile diagram scrolls within its viewport without page overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/work/fuel-station-erp');
  const viewport = page.locator('.diagram__viewport').first();
  await expect(viewport).toBeVisible();
  const sizes = await viewport.evaluate((element) => ({
    width: element.clientWidth,
    content: element.scrollWidth,
  }));
  expect(sizes.content).toBeGreaterThan(sizes.width);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(
    true,
  );
});
