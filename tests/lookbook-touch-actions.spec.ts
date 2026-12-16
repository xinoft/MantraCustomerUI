import { test, expect } from '@playwright/test';
import { mockCart } from './mock-cart';

for (const width of [390, 768]) {
  test(`lookbook actions work without hover at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const product = { id: 610, name: 'Lookbook saree', code: 'LOOK1', slug: 'lookbook-saree', shortDescription: null, fullDescription: null, price: 100, currentPrice: 80, stockCount: 5, createdTime: '2026-12-15', lastUpdatedTime: '2026-12-15', categories: [], files: [{ id: 1, name: 'Product', contentType: 'image/webp', fileSize: 100, isDefault: true, url: '/assets/images/product-img/fashion/product-new-01-a-1.webp' }] };
    await mockCart(page, [product]);
    await page.route('**/api/ecommerce/categories', r => r.fulfill({ json: [] }));
    await page.route('**/api/ecommerce/homepage', r => r.fulfill({ json: { designId: 1, isCustomized: true, carouselEnabled: false, slides: [], lookbook: { isEnabled: true, isCustomized: true, heading: 'Lookbook Special Denim', imageUrl: '/assets/images/lookbook-images/lookbook-image-01.webp', points: [{ id: 'point', productId: 610, x: 50, y: 50 }], products: [product] } } }));
    await page.goto('/home');
    const card = page.locator('[data-homepage-lookbook] [data-recommended-product="610"]');
    await card.scrollIntoViewIfNeeded();
    await page.mouse.move(0, 0);
    const actions = card.locator('.recommended-quick-actions');
    await expect(actions).toHaveCSS('opacity', '1');
    await expect(actions).toHaveCSS('visibility', 'visible');
    for (const button of await actions.locator('button').all()) {
      await expect(button).toBeVisible();
      const bounds = (await button.boundingBox())!;
      const cardBounds = (await card.boundingBox())!;
      expect(bounds.width).toBeGreaterThanOrEqual(40);
      expect(bounds.x).toBeGreaterThanOrEqual(cardBounds.x);
      expect(bounds.x + bounds.width).toBeLessThanOrEqual(cardBounds.x + cardBounds.width + 1);
    }
    await expect(actions.getByRole('button', { name: 'Quick view', exact: true })).toBeVisible();
    await actions.getByRole('button', { name: 'Quick view', exact: true }).click();
    await expect(page.locator('#quickviewModal')).toBeVisible();
  });
}
