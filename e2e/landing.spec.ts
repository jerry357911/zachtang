import { expect, test } from '@playwright/test';

test('landing page shows the product and the non-affiliation notice', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Zach');
  await expect(page.getByText('Not affiliated with Amazon.')).toBeVisible();
});
