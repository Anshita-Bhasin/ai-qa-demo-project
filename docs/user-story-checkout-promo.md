# User Story: Checkout Promo Code

As a shopper, I want to apply a promo code during checkout so that I can receive eligible discounts before payment.

## Acceptance Criteria

1. Shopper can enter promo code `SAVE20`.
2. Valid promo code applies a `$20.00` discount.
3. Checkout total changes from `$100.00` to `$80.00`.
4. Shopper can continue to the payment step after applying the promo code.
5. Invalid promo code shows a clear error message and does not change the total.
6. Promo application should work on desktop and mobile viewports.

## Risk Notes

- Promo logic affects revenue and checkout conversion.
- Mobile checkout must be covered because most customer traffic is mobile.
- Regression coverage should verify both discount calculation and payment continuation.
