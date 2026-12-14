import { test, expect } from '@playwright/test';

for (const width of [360, 390, 768, 1440]) {
  test(`account orders use available space at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.route('**/api/ecommerce/**', route => {
      const path = new URL(route.request().url()).pathname;
      const json = path.endsWith('/auth/me') ? { id: 1, firstName: 'Test', email: 'customer@example.test' }
        : path.endsWith('/orders') ? { total: 1, page: 1, pageSize: 10, items: [{ id: 1, orderNumber: 'ORD-000001', createdAt: '2026-12-10T10:00:00Z', status: 1, statusName: 'Confirmed', totalAmount: 1299, quantity: 1, items: [{ id: 1, name: 'Handloom cotton saree with a long product name', code: 'M001', quantity: 1, unitPrice: 1299, totalAmount: 1299, statusName: 'Confirmed' }] }] }
        : path.endsWith('/cart') ? { items: [], subtotal: 0, totalQuantity: 0 }
        : path.endsWith('/wishlist') ? { items: [] } : [];
      return route.fulfill({ json });
    });
    await page.goto('/order-history');
    await expect(page.locator('.order-card')).toBeVisible();
    const sidebar = page.locator('.rbt-profile-sidebar');
    const content = page.locator('.rbt-profile-content-area');
    const side = (await sidebar.boundingBox())!;
    const panel = (await content.boundingBox())!;
    if (width < 992) {
      expect(side.height).toBeLessThan(310);
      expect(panel.y).toBeLessThan(side.y + side.height + 30);
      expect(panel.width).toBeGreaterThan(width - 65);
      expect(await sidebar.evaluate(el => el.scrollHeight - el.clientHeight)).toBeLessThan(2);
    } else {
      expect(panel.x).toBeGreaterThan(side.x + side.width);
      expect(Math.abs(panel.y - side.y)).toBeLessThan(5);
    }
    await page.locator('.order-summary').click();
    await expect(page.locator('.order-product')).toBeVisible();
    if (width < 768) {
      expect(await page.locator('.order-item-table').evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThan(2);
      await expect(page.locator('td[data-label="Quantity"]')).toBeVisible();
    }
    await sidebar.getByRole('link', { name: 'Personal info' }).click();
    await expect(page.getByRole('heading', { name: 'Personal info', exact: true })).toBeVisible();
  });
}
