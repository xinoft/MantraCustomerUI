import type { StorefrontSeoMetadata } from '../services/storefront-seo.service';

const TITLES: Record<string, string> = {
  '/': 'Mantara | Jewellery & Accessories', '/home': 'Mantara | Jewellery & Accessories',
  '/products': 'Shop jewellery | Mantara', '/contact': 'Contact us | Mantara', '/policies': 'Store policies | Mantara',
};
/** Provides safe temporary metadata when a configuration request fails or a new route starts loading. */
export function seoFallback(url: string): StorefrontSeoMetadata {
  return { title: TITLES[url.split('?')[0]] || 'Mantara', description: 'Discover jewellery and accessories from Mantara.',
    canonicalUrl: '', robots: 'noindex,follow', siteName: 'Mantara', imageUrl: '', ogType: 'website', googleVerification: '', structuredData: '[]', statusCode: 200 };
}
/** Validates JSON without treating it as executable markup. */
export function seoJson(value: string): string {
  try { return JSON.stringify(JSON.parse(value)); } catch { return ''; }
}
