# Plan: Playwright POM Framework for SauceDemo

## Context

The repo currently has a flat, single-file Playwright suite (`playwright/tests/checkout-promo.spec.ts`, `weak-checkout-test.spec.ts`) targeting the local demo app at `http://localhost:4173`. Those follow [CLAUDE.md](CLAUDE.md)'s conventions: `data-testid`/stable locators, no hard waits, `checkout-promo.spec.ts` as the "good" reference vs. `weak-checkout-test.spec.ts` as the deliberately weak example.

The user wants a **second, independent Playwright suite** targeting `https://www.saucedemo.com`, built from scratch using a Page Object Model (POM) + fixtures pattern — something the current suite doesn't use at all (both existing specs call `page.getByTestId(...)` directly inline). This will demonstrate a more scalable framework structure for the training demo, covering the standard SauceDemo flow: login → inventory (add to cart) → cart → checkout (info → overview → complete).

The existing WDIO page-object class (`webdriverio/test/pageobjects/checkout.page.js`) is the only POM precedent in the repo — plain getter-based locators, `async` action methods — and the new Playwright POM classes should follow that same spirit (locators as getters, actions as methods), translated into Playwright idioms (`Locator` objects, fixture-injected `page`).

No changes to the existing `playwright/tests/*.spec.ts`, `playwright.config.ts`'s existing project structure for the local app, or the WDIO suite — this is purely additive.

## 1. Files to create

```
playwright/saucedemo/
  pages/
    login.page.ts
    inventory.page.ts
    cart.page.ts
    checkout.page.ts        # covers checkout-step-one (info) + step-two (overview)
    checkout-complete.page.ts
  fixtures/
    saucedemo.fixtures.ts
  tests/
    login.spec.ts
    checkout-flow.spec.ts
playwright.saucedemo.config.ts
```

Rationale for a **separate config file** rather than adding a `saucedemo` project to the existing `playwright.config.ts`: the existing config's `baseURL` (`http://localhost:4173`) and `webServer` (spawns the local `http-server`) don't apply to SauceDemo — a live external site needs neither. Bolting a third project with a different `baseURL` onto the same config file is possible but muddies `testDir` resolution and risks the local `webServer` block spinning up unnecessarily for a SauceDemo-only run. A dedicated `playwright.saucedemo.config.ts` (same pattern the repo already uses of naming the config file per-purpose, e.g. `-c playwright.config.ts` in `package.json`) keeps the two suites fully isolated, mirroring how WDIO and Playwright are already kept separate.

## 2. Page object classes

All page objects use Playwright's idiomatic style: constructor takes `page: Page`, locators are `readonly` properties initialized in the constructor (or getters — constructor-init is more idiomatic Playwright and typical for TS POMs), action methods are `async`.

- **`login.page.ts`** — `LoginPage`
  - Locators: `usernameInput` (`#user-name`), `passwordInput` (`#password`), `loginButton` (`#login-button`), `errorMessage` (`[data-test="error"]`)
  - Methods: `goto()`, `login(username, password)`, `getErrorText()`
  - SauceDemo's own DOM uses `data-test` (not `data-testid`) attributes on nearly every interactive element — these are the stable locators to use here, consistent with the project's "prefer test IDs" rule from [prompts/playwright-generate.txt](prompts/playwright-generate.txt) even though the attribute name differs from the local app's convention.

- **`inventory.page.ts`** — `InventoryPage`
  - Locators: `inventoryList`, `cartBadge` (`.shopping_cart_badge`), `cartLink` (`.shopping_cart_link`), a method-driven per-item locator (`addToCartButton(itemName)` via `[data-test="add-to-cart-{slug}"]` or by filtering `.inventory_item` on its title text — safer/more stable to build the selector from the item's visible name than hardcode slugs)
  - Methods: `addItemToCart(itemName)`, `goToCart()`, `getCartCount()`

- **`cart.page.ts`** — `CartPage`
  - Locators: `cartItems` (`.cart_item`), `checkoutButton` (`#checkout`)
  - Methods: `getCartItemNames()`, `proceedToCheckout()`

- **`checkout.page.ts`** — `CheckoutPage` (handles both step-one "your information" and step-two "overview", since they're a single linear sub-flow)
  - Locators: `firstNameInput` (`#first-name`), `lastNameInput` (`#last-name`), `postalCodeInput` (`#postal-code`), `continueButton` (`#continue`), `finishButton` (`#finish`), `summaryTotal` (`.summary_total_label`)
  - Methods: `fillInformation(firstName, lastName, postalCode)`, `continueToOverview()`, `getTotal()`, `finish()`

- **`checkout-complete.page.ts`** — `CheckoutCompletePage`
  - Locators: `completeHeader` (`.complete-header`), `backHomeButton` (`#back-to-products`)
  - Methods: `getConfirmationText()`

## 3. Fixture file contents

`fixtures/saucedemo.fixtures.ts` extends Playwright's base `test` via `test.extend<...>()`, exposing each page object as an injected fixture so specs never manually `new` them up:

```ts
type SauceDemoFixtures = {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
  checkoutCompletePage: CheckoutCompletePage;
};

export const test = base.extend<SauceDemoFixtures>({
  loginPage: async ({ page }, use) => { await use(new LoginPage(page)); },
  inventoryPage: async ({ page }, use) => { await use(new InventoryPage(page)); },
  cartPage: async ({ page }, use) => { await use(new CartPage(page)); },
  checkoutPage: async ({ page }, use) => { await use(new CheckoutPage(page)); },
  checkoutCompletePage: async ({ page }, use) => { await use(new CheckoutCompletePage(page)); },
});
export { expect } from '@playwright/test';
```

Also holds shared test data as exported constants (not a fixture, just co-located): `STANDARD_USER = 'standard_user'`, `LOCKED_OUT_USER = 'locked_out_user'`, `PASSWORD = 'secret_sauce'` — SauceDemo's well-known fixed credentials. Specs import `{ test, expect }` from this file instead of directly from `@playwright/test`.

A **logged-in state fixture** (`loggedInPage` or similar, performing login in a `beforeEach`-style fixture setup) is intentionally deferred to the checkout spec itself rather than baked into the fixture file — keeping `login.spec.ts` able to test the raw unauthenticated login flow (including `locked_out_user` failure case) without fighting an auto-login fixture. Instead, `checkout-flow.spec.ts` will call `loginPage.login(STANDARD_USER, PASSWORD)` explicitly in a local `test.beforeEach`.

## 4. How the existing tests change

**They don't.** `playwright/tests/checkout-promo.spec.ts` and `playwright/tests/weak-checkout-test.spec.ts` stay exactly as-is, per your answer. `playwright.config.ts` (the local-app config) is also untouched — no new project is added to it. `package.json` gains one new script (see below) but no existing script changes.

## 5. Resulting test suites

After this work, the repo has **three** independent, runnable suites:

1. **Playwright / local app** (unchanged) — `npm run test:playwright` → `playwright.config.ts` → `playwright/tests/*.spec.ts` → `desktop-chromium` + `mobile-safari` projects against `http://localhost:4173`.
2. **Playwright / SauceDemo** (new) — new script `npm run test:playwright:saucedemo` → `npx playwright test -c playwright.saucedemo.config.ts` → `playwright/saucedemo/tests/*.spec.ts` → `login.spec.ts` (valid login, locked-out-user error, invalid credentials) + `checkout-flow.spec.ts` (add item to cart → cart → checkout info → overview total assertion → finish → confirmation) against `https://www.saucedemo.com`, using the POM classes via the fixture file.
3. **WebdriverIO / local app** (unchanged) — `npm run test:wdio` → `wdio.conf.js` → `webdriverio/test/specs/**/*.js`.

## Verification

- `npx playwright test -c playwright.saucedemo.config.ts` runs the new suite headlessly against the live SauceDemo site and passes.
- `npx playwright test -c playwright.saucedemo.config.ts --headed` for a visual check of the full checkout flow.
- `npm run test:playwright` and `npm run test:wdio` still pass unchanged, confirming no regression to the existing suites.
- Spot-check that locators use `data-test` attributes (SauceDemo's actual convention) rather than assumed `data-testid`, since that's a real difference from the local app that's easy to get wrong when copying patterns.
