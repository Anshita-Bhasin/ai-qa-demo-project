import { type Locator, type Page } from '@playwright/test';

export class InventoryPage {
  readonly page: Page;
  readonly inventoryList: Locator;
  readonly cartBadge: Locator;
  readonly cartLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.inventoryList = page.locator('.inventory_list');
    this.cartBadge = page.locator('.shopping_cart_badge');
    this.cartLink = page.locator('.shopping_cart_link');
  }

  private itemByName(itemName: string): Locator {
    return this.page.locator('.inventory_item').filter({ hasText: itemName });
  }

  async addItemToCart(itemName: string) {
    await this.itemByName(itemName).getByRole('button', { name: 'Add to cart' }).click();
  }

  async goToCart() {
    await this.cartLink.click();
  }

  async getCartCount() {
    return this.cartBadge.textContent();
  }
}
