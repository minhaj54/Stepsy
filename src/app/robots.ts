import { MetadataRoute } from 'next';

const baseUrl = 'https://www.zarwinto.com';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/api/',
          '/admin/',
          '/account/',
          '/cart',
          '/checkout',
          '/store/*/manage/',
          '/search',
          '/*?*sort=',
          '/*?*filter=',
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
