import React from 'react';
import HomeClient from './HomeClient';
import { getProducts, getBrands, getCategories, getTestimonials, getBlogPosts } from '../lib/data/products';
import { getStores } from '../lib/data/stores';

export const metadata = {
  title: "Zarwinto",
  description: "India's footwear marketplace for trusted brands at honest prices. Shop sneakers, boots, and casual footwear with free shipping, COD, and easy returns.",
  keywords: ["buy shoes online", "footwear marketplace", "sneakers", "boots", "loafers", "formal shoes", "athletic shoes", "Zarwinto", "online shoe store", "best footwear brand", "premium shoes", "designer sneakers"],
  openGraph: {
    title: "Zarwinto - Footwear Marketplace",
    description: "India's footwear marketplace for trusted brands at honest prices. Shop sneakers, boots, and casual footwear.",
    url: "https://www.zarwinto.com",
    siteName: "Zarwinto",
    type: "website",
    images: [
      {
        url: "https://www.zarwinto.com/images/home/need-running.jpg",
        width: 1200,
        height: 1600,
        alt: "Zarwinto - India's Footwear-Only Marketplace",
      }
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Zarwinto - Footwear Marketplace",
    description: "India's footwear marketplace for trusted brands at honest prices. Shop sneakers, boots, and casual footwear.",
    images: ["https://www.zarwinto.com/images/home/need-running.jpg"],
  },
  alternates: {
    canonical: "https://www.zarwinto.com",
  },
};

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [products, brands, categories, testimonials, stores, blogPosts] = await Promise.all([
    getProducts(),
    getBrands(),
    getCategories(),
    getTestimonials(),
    getStores(),
    getBlogPosts(),
  ]);

  return (
    <HomeClient
      products={products}
      brands={brands}
      categories={categories}
      testimonials={testimonials}
      stores={stores}
      blogPosts={blogPosts}
    />
  );
}
