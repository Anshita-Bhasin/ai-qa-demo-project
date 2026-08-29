import { test, expect } from '@playwright/test';

test('apply promo code at checkout', async ({ page }) => {
    await page.fill('data-testid=“promoCode”', "SAVE20");
    const beforeTotal = await page.$eval('data-testid=“total”', el => el.textContent);
    expect(beforeTotal).toBe("$100.00");

    // Apply promo code
    await Promise.all([
        page.click('button[data-testid=“applyPromoCodeBtn”]'),
        page.waitForResponse('https://example.com/api/promo’, ‘method’: ‘POST’)
    ]);

    const afterTotal = await page.$eval(‘data-testid=“total”’, el => el.textContent);
    expect(afterTotal).toBe(“$80.00”);

    // Proceed to payment
    await page.click(‘button[data-testid=“proceedToPaymentBtn”]’);
});