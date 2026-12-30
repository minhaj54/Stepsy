import { MetadataRoute } from 'next';
import { getProducts, getBlogPosts } from '../lib/data/products';
import { getStores } from '../lib/data/stores';

const baseUrl = 'https://www.zarwinto.com';
const STATIC_LASTMOD = new Date('2026-12-30');

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, blogPosts, stores] = await Promise.all([
    getProducts(),
    getBlogPosts(),
    getStores(),
  ]);

  const staticPages = [
    { url: baseUrl, lastModified: STATIC_LASTMOD },
    { url: `${baseUrl}/shop`, lastModified: STATIC_LASTMOD },
    { url: `${baseUrl}/blog`, lastModified: STATIC_LASTMOD },
    { url: `${baseUrl}/about`, lastModified: STATIC_LASTMOD },
    { url: `${baseUrl}/faq`, lastModified: STATIC_LASTMOD },
    { url: `${baseUrl}/partners`, lastModified: STATIC_LASTMOD },
    { url: `${baseUrl}/open-store`, lastModified: STATIC_LASTMOD },
    { url: `${baseUrl}/terms`, lastModified: STATIC_LASTMOD },
    { url: `${baseUrl}/privacy`, lastModified: STATIC_LASTMOD },
    { url: `${baseUrl}/returns`, lastModified: STATIC_LASTMOD },
    { url: `${baseUrl}/shipping`, lastModified: STATIC_LASTMOD },
    { url: `${baseUrl}/size-guide`, lastModified: STATIC_LASTMOD },
  ];

  const productPages = products.map((product) => ({
    url: `${baseUrl}/product/${product.slug}`,
    lastModified: new Date(product.created_at),
  }));

  const blogPages = blogPosts.map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: new Date(post.published_at),
  }));

  const storePages = stores.map((store) => ({
    url: `${baseUrl}/store/${store.slug}`,
    lastModified: new Date(store.updated_at),
  }));

  return [
    ...staticPages,
    ...productPages,
    ...blogPages,
    ...storePages,
  ];
}