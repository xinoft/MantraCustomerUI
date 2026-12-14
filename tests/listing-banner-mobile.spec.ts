import { test, expect } from '@playwright/test';

for (const width of [320, 390, 767, 768, 991, 1440]) {
  test(`listing banner fits ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.route('**/banner-fixture.svg', r => r.fulfill({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="210"><rect width="1920" height="210" fill="#dce6ed"/><text x="10" y="110">Full banner artwork</text></svg>' }));
    await page.route('**/api/ecommerce/**', r => {
      const path = new URL(r.request().url()).pathname;
      return r.fulfill({ json: path.endsWith('/product-page') ? { bannerEnabled: true, tilesEnabled: false, tiles: [], banner: { id: 'offer', imageUrl: '/banner-fixture.svg', url: '/products?categoryId=1', heading: 'Discover our beautiful handloom collection for every celebration', description: 'Explore new arrivals, thoughtful details and exclusive festive offers, available for a limited time.', priceText: 'Starting from ₹1,299', previousPriceText: '₹1,999' } }
        : path.endsWith('/products') ? { items: [], totalCount: 0 }
        : path.endsWith('/auth/me') ? null : path.endsWith('/cart') ? { items: [], subtotal: 0, totalQuantity: 0 }
        : path.endsWith('/wishlist') ? { items: [] } : [] });
    });
    await page.goto('/products');
    const banner = page.locator('.listing-banner');
    await expect(banner).toBeVisible();
    await expect(banner).toHaveAttribute('href', '/products?categoryId=1');
    await expect(banner.locator('img')).toHaveJSProperty('naturalWidth', 1920);
    const image = (await banner.locator('img').boundingBox())!;
    const copy = (await banner.locator('.listing-banner-inner').boundingBox())!;
    const bounds = (await banner.boundingBox())!;
    expect(bounds.x).toBeGreaterThanOrEqual(0);
    expect(bounds.x + bounds.width).toBeLessThanOrEqual(width + 1);
    expect(await banner.evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThan(2);
    if (width < 992) {
      expect(image.width / image.height).toBeCloseTo(1920 / 210, 1);
      expect(copy.y).toBeGreaterThanOrEqual(image.y + image.height - 1);
      expect(copy.y + copy.height).toBeLessThanOrEqual(bounds.y + bounds.height + 1);
    } else {
      expect(copy.y).toBeLessThan(image.y + image.height);
      await expect(banner.locator('img')).toHaveCSS('object-fit', 'cover');
    }
  });
}

test('mobile image-only banner has no empty panel', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route('**/api/ecommerce/product-page', r => r.fulfill({ json: { bannerEnabled: true, tilesEnabled: false, tiles: [], banner: { id: 'image', imageUrl: '/assets/images/logo/mantara-logo.png', url: '/products', heading: null, description: null, priceText: null, previousPriceText: null } } }));
  await page.goto('/products');
  await expect(page.locator('.listing-banner img')).toBeVisible();
  await expect(page.locator('.listing-banner-inner')).toHaveCount(0);
});
