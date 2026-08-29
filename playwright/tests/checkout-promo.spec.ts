import { expect, test } from '@playwright/test';

test.describe('checkout promo code', () => {
  test('applies SAVE20 and updates the checkout total', async ({ page }) => {
    await page.goto('/');

    await page.getByTestId('promo-code-input').fill('SAVE20');
    await page.getByTestId('apply-promo-button').click();

    await expect(page.getByTestId('promo-message')).toHaveText('SAVE20 applied. You saved $20.00.');
    await expect(page.getByTestId('discount')).toHaveText('-$20.00');
    await expect(page.getByTestId('total')).toHaveText('$80.00');
  });

  test('keeps payment step visible after applying SAVE20', async ({ page }) => {
    await page.goto('/');

    await page.getByTestId('promo-code-input').fill('SAVE20');
    await page.getByTestId('apply-promo-button').click();
    await page.getByTestId('continue-payment-button').click();

    await expect(page.getByTestId('payment-step')).toBeVisible();
    await expect(page.getByTestId('payment-status')).toContainText('Payment step is ready');
  });
});
