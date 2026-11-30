import type { MetadataRoute } from 'next';

/**
 * Sitemap for the portfolio: the home page and the résumé page only.
 *
 * TODO (needs Anti's real domain): there is no canonical deployment URL
 * in the repo, so no domain is invented here. Set NEXT_PUBLIC_SITE_URL
 * (e.g. https://adeel.example.com) to the real deployment domain before
 * launch; until then the sitemap falls back to https://example.com, which
 * is a placeholder and MUST NOT be submitted to search engines as-is.
 */
const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ?? 'https://example.com'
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
