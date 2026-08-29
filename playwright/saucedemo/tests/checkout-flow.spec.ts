import { test, expect, STANDARD_USER, PASSWORD } from '../fixtures/saucedemo.fixtures';

const ITEM_NAME = 'Sauce Labs Backpack';

test.describe('saucedemo checkout flow', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.login(STANDARD_USER, PASSWORD);
  });

  test('completes checkout after adding an item to the cart', async ({
    page,
    inventoryPage,
    cartPage,
    checkoutPage,
    checkoutCompletePage,
  }) => {
    await inventoryPage.addItemToCart(ITEM_NAME);
    await expect(inventoryPage.cartBadge).toHaveText('1');

    await inventoryPage.goToCart();
    await expect(page).toHaveURL(/cart\.html/);
    await expect(cartPage.cartItems).toHaveCount(1);
    await expect((await cartPage.getCartItemNames())[0]).toBe(ITEM_NAME);

    await cartPage.proceedToCheckout();
    await expect(page).toHaveURL(/checkout-step-one\.html/);

    await checkoutPage.fillInformation('Jane', 'Doe', '94105');
    await checkoutPage.continueToOverview();
    await expect(page).toHaveURL(/checkout-step-two\.html/);
    await expect(checkoutPage.summaryTotal).toContainText('Total');

    await checkoutPage.finish();
    await expect(page).toHaveURL(/checkout-complete\.html/);
    await expect(checkoutCompletePage.completeHeader).toHaveText('Thank you for your order!');
  });
});
