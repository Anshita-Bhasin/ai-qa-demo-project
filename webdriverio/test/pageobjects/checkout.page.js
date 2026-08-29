class CheckoutPage {
  get promoCodeInput() {
    return $('[data-testid="promo-code-input"]');
  }

  get applyPromoButton() {
    return $('[data-testid="apply-promo-button"]');
  }

  get promoMessage() {
    return $('[data-testid="promo-message"]');
  }

  get discount() {
    return $('[data-testid="discount"]');
  }

  get total() {
    return $('[data-testid="total"]');
  }

  get continuePaymentButton() {
    return $('[data-testid="continue-payment-button"]');
  }

  get paymentStatus() {
    return $('[data-testid="payment-status"]');
  }

  async open() {
    await browser.url('/');
  }

  async applyPromo(code) {
    await this.promoCodeInput.setValue(code);
    await this.applyPromoButton.click();
  }
}

module.exports = new CheckoutPage();
