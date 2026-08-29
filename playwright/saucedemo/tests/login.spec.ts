import { test, expect, STANDARD_USER, LOCKED_OUT_USER, PASSWORD } from '../fixtures/saucedemo.fixtures';

test.describe('saucedemo login', () => {
  test('logs in with valid credentials and lands on the inventory page', async ({
    page,
    loginPage,
  }) => {
    await loginPage.goto();
    await loginPage.login(STANDARD_USER, PASSWORD);

    await expect(page).toHaveURL(/inventory\.html/);
  });

  test('shows an error for a locked out user', async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.login(LOCKED_OUT_USER, PASSWORD);

    await expect(loginPage.errorMessage).toBeVisible();
    await expect(loginPage.errorMessage).toContainText('locked out');
  });

  test('shows an error for invalid credentials', async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.login('invalid_user', 'wrong_password');

    await expect(loginPage.errorMessage).toBeVisible();
    await expect(loginPage.errorMessage).toContainText('Username and password do not match');
  });
});
