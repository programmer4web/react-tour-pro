import { expect, test } from '@playwright/test';

test('spotlight, keyboard navigation, and Escape close', async ({ page }) => {
  await page.goto('/');

  await page.getByRole('button', { name: 'Start tour' }).click();

  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText('Welcome');
  await expect(page.locator('svg mask rect[fill="black"]')).toHaveCount(1);
  await expect(page.locator('svg mask rect[fill="black"]')).toHaveAttribute('rx', '8');

  await page.keyboard.press('ArrowRight');
  await expect(dialog).toContainText('Search');

  await page.keyboard.press('ArrowRight');
  await expect(dialog).toContainText('Centered step');

  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();

  await page.getByRole('button', { name: 'Start tour' }).click();
  await page.getByRole('button', { name: 'Next' }).click();
  await expect(dialog).toContainText('Search');
  await page.getByRole('button', { name: 'Next' }).click();
  await expect(dialog).toContainText('Centered step');
  await page.getByRole('button', { name: 'Finish' }).click();
  await expect(page.getByText('Tour finished')).toBeVisible();
});
