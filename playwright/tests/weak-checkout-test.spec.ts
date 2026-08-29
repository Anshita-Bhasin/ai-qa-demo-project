import { expect, test } from '@playwright/test';

test('promo code works', async ({ page }) => {
  await page.goto('http://localhost:4173');
  await page.locator('input').fill('SAVE20');
  await page.locator('button').first().click();
  await page.waitForTimeout(2000);
  await expect(page.locator('body')).toContainText('$80.00');
});
