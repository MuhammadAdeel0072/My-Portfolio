import type { MetadataRoute } from 'next';

/**
 * Sitemap for the portfolio: the home page and the résumé page only.
 * Canonical domain is https://adeelkhan.online/ (the live deployment).
 */
const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ?? 'https://adeelkhan.online'
).replace(/\/$/, '');

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return [
    {
      url: `${siteUrl}/`,
      lastModified,
      changeFrequency: 'monthly',
      priority: 1,
    },
    {
      url: `${siteUrl}/resume`,
      lastModified,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
  ];
}
