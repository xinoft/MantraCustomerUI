import { test, expect } from '@playwright/test';

for (const width of [320, 390, 767, 1440]) {
  test(`catalogue photo framing at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.route('**/portrait-*.svg', r => r.fulfill({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="624" height="846"><rect width="624" height="846" fill="#a86157"/></svg>' }));
    const product = { id: 1, name: 'Cotton saree', code: 'M001', slug: 'cotton-saree', price: 1299, currentPrice: 1299, stockCount: 5, categories: [], createdTime: '2026-12-14', lastUpdatedTime: '2026-12-14', files: [1, 2].map(id => ({ id, name: 'Photo', contentType: 'image/svg+xml', fileSize: 200, isDefault: id === 1, url: `/portrait-${id}.svg` })) };
    await page.route('**/api/ecommerce/**', r => {
      const path = new URL(r.request().url()).pathname;
      return r.fulfill({ json: path.endsWith('/products') ? { totalCount: 1, items: [product] }
        : path.endsWith('/product-page') ? { bannerEnabled: false, tilesEnabled: false, tiles: [] }
        : path.endsWith('/auth/me') ? null : path.endsWith('/cart') ? { items: [], subtotal: 0, totalQuantity: 0 }
        : path.endsWith('/wishlist') ? { items: [] } : [] });
    });
    await page.goto('/products');
    const frame = page.locator('app-product-catalog .rbt-card-img').first();
    const image = frame.locator('.rbt-prd-img');
    await expect(image).toHaveJSProperty('naturalWidth', 624);
    const bounds = (await frame.boundingBox())!;
    const photo = (await image.boundingBox())!;
    if (width < 768) {
      expect(Math.abs(photo.width - bounds.width)).toBeLessThan(2);
      expect(photo.width / photo.height).toBeCloseTo(624 / 846, 2);
      await expect(image).toHaveCSS('object-fit', 'cover');
      await expect(frame.locator('.rbt-hover-img')).toHaveCSS('object-fit', 'cover');
    } else {
      await expect(image).toHaveCSS('object-fit', 'contain');
      expect(photo.width / photo.height).toBeCloseTo(1246 / 976, 2);
    }
    await expect(frame.locator('a').first()).toHaveAttribute('href', '/product-details?productId=1');
  });
}
