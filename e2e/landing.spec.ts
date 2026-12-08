import { expect, test } from '@playwright/test';

test('landing page shows the product, the upload box and the non-affiliation notice', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Zach');
  await expect(page.getByText('Drop your Amazon export here')).toBeVisible();
  await expect(page.getByText('Not affiliated with Amazon.')).toBeVisible();
});

test('a wrong file type shows a clear message', async ({ page }) => {
  await page.goto('/');
  await page.locator('input[type=file]').setInputFiles({ name: 'photo.png', mimeType: 'image/png', buffer: Buffer.from('x') });
  await expect(page.getByRole('alert')).toContainText("isn't a ZIP or CSV file");
});
