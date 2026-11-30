import type { MetadataRoute } from 'next';

/**
 * Robots rules — generated here (the static public/robots.txt was
 * removed: a static file in public/ would shadow this generated file).
 * The sitemap is always referenced: the canonical domain is
 * https://adeelkhan.online/.
 */
const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ?? 'https://adeelkhan.online'
).replace(/\/$/, '');

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: 'Googlebot', allow: '/' },
      { userAgent: 'Bingbot', allow: '/' },
      { userAgent: 'Twitterbot', allow: '/' },
      { userAgent: 'facebookexternalhit', allow: '/' },
      { userAgent: '*', allow: '/' },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
