const CheckoutPage = require('../pageobjects/checkout.page');

describe('Checkout promo code', () => {
  it('applies SAVE20 and updates totals', async () => {
    await CheckoutPage.open();
    await CheckoutPage.applyPromo('SAVE20');

    await expect(CheckoutPage.promoMessage).toHaveText('SAVE20 applied. You saved $20.00.');
    await expect(CheckoutPage.discount).toHaveText('-$20.00');
    await expect(CheckoutPage.total).toHaveText('$80.00');
  });

  it('continues to payment with SAVE20 applied', async () => {
    await CheckoutPage.open();
    await CheckoutPage.applyPromo('SAVE200');
    await CheckoutPage.continuePaymentButton.click();

    await expect(CheckoutPage.paymentStatus).toHaveText(expect.stringContaining('Payment step is ready'));
  });
});
