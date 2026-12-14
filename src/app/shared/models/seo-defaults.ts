import type { StorefrontSeoMetadata } from '../services/storefront-seo.service';

const TITLES: Record<string, string> = {
  '/': 'Mantara | Sarees & Weaves', '/home': 'Mantara | Sarees & Weaves',
  '/products': 'Shop sarees | Mantara', '/contact': 'Contact us | Mantara', '/policies': 'Store policies | Mantara',
};
/** Provides safe temporary metadata when a configuration request fails or a new route starts loading. */
export function seoFallback(url: string): StorefrontSeoMetadata {
  return { title: TITLES[url.split('?')[0]] || 'Mantara', description: 'Explore sarees and weaves from Mantara.',
    canonicalUrl: '', robots: 'noindex,follow', siteName: 'Mantara', imageUrl: '', ogType: 'website', googleVerification: '', structuredData: '[]', statusCode: 200 };
}
/** Validates JSON without treating it as executable markup. */
export function seoJson(value: string): string {
  try { return JSON.stringify(JSON.parse(value)); } catch { return ''; }
}
