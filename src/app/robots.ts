import { MetadataRoute } from 'next';

const PRIVATE_DISALLOW = [
  '/admin/',
  '/journalist/',
  '/profile/',
  '/api/',
  '/login',
  '/forgot-password',
  '/reset-password/',
  '/newsletter/',
  '/request-account',
  '/search',
];

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXTAUTH_URL || 'https://press.bittonik.com';

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: PRIVATE_DISALLOW,
      },
      {
        userAgent: ['OAI-SearchBot', 'GPTBot', 'ClaudeBot', 'PerplexityBot', 'Google-Extended'],
        allow: '/',
        disallow: PRIVATE_DISALLOW,
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
