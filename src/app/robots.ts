import type { MetadataRoute } from 'next';

/**
 * Robots rules — moved here from public/robots.txt (same allow-all rules,
 * verbatim) so the sitemap reference can be conditional. The static
 * public/robots.txt was removed: a static file in public/ would shadow
 * this generated file.
 *
 * The sitemap is referenced only when NEXT_PUBLIC_SITE_URL is set to the
 * real deployment domain (see sitemap.ts TODO). Until then there is no
 * sitemap URL to advertise.
 */
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '');

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: 'Googlebot', allow: '/' },
      { userAgent: 'Bingbot', allow: '/' },
      { userAgent: 'Twitterbot', allow: '/' },
      { userAgent: 'facebookexternalhit', allow: '/' },
      { userAgent: '*', allow: '/' },
    ],
    ...(siteUrl ? { sitemap: `${siteUrl}/sitemap.xml` } : {}),
  };
}
