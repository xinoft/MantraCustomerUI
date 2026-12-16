import { test, expect } from '@playwright/test';
import { mockCart } from './mock-cart';

for (const customized of [true]) {
  for (const width of [390, 1440]) {
    test(`${customized ? 'saved' : 'template'} lookbook hotspot scroll at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await mockCart(page);
      await page.route('**/api/ecommerce/categories', r => r.fulfill({ json: [] }));
      const product = { id: 610, name: 'Lookbook saree', code: 'LOOK1', slug: 'lookbook', stockCount: 5, categories: [], files: [], createdTime: '2026-12-15', lastUpdatedTime: '2026-12-15' };
      await page.route('**/api/ecommerce/homepage', r => r.fulfill({ json: { designId: 1, isCustomized: true, carouselEnabled: false, slides: [], recommendations: { isEnabled: false }, clearance: { isEnabled: false }, weeklyItem: { isEnabled: false }, topSelling: { isEnabled: false }, youtubeShorts: { isEnabled: false }, instagramReels: { isEnabled: false }, lookbook: { isEnabled: true, isCustomized: customized, heading: 'Lookbook Special Denim', imageUrl: '/assets/images/lookbook-images/lookbook-image-01.webp', points: [{ id: 'first', productId: 610, x: 50, y: 35 }], products: [product] } } }));
      await page.goto('/home');
      await expect(page.locator('[data-storefront-ready]')).toHaveCount(1);
      const section = page.locator(customized ? '[data-homepage-lookbook]' : '[data-template-lookbook]');
      const hotspot = section.locator(customized ? '[data-lookbook-point]' : '.show-rbt-lookbook-dot').first();
      await hotspot.scrollIntoViewIfNeeded();
      const before = await page.evaluate(() => window.scrollY);
      const target = section.locator(customized ? '[data-lookbook-product]' : '.product-swiper-activation-three-lookbook').first();
      await target.evaluate(el => {
        const original = el.scrollIntoView.bind(el);
        el.scrollIntoView = options => {
          if (typeof options === 'object') el.setAttribute('data-scroll-block', options.block ?? '');
          original(options);
        };
      });
      await hotspot.click();
      if (width < 992) {
        await expect.poll(async () => (await target.boundingBox())!.y).toBeGreaterThanOrEqual(100);
        await expect.poll(async () => (await target.boundingBox())!.y).toBeLessThan(150);
        expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(before);
      } else {
        if (customized) await expect(target).toHaveAttribute('data-scroll-block', 'nearest');
        else await expect(target).not.toHaveAttribute('data-scroll-block');
      }
    });
  }
}
