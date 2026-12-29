import React from 'react';
import HomeClient from './HomeClient';
import { getProducts, getBrands, getCategories, getTestimonials } from '../lib/data/products';

export const metadata = {
  title: "Zarwinto - Footwear Marketplace | Buy Shoes Online",
  description: "India's footwear marketplace for trusted brands at honest prices. Shop sneakers, boots, and casual footwear with free shipping, COD, and easy returns.",
  keywords: ["buy shoes online", "footwear marketplace", "sneakers", "boots", "loafers", "formal shoes", "athletic shoes", "Zarwinto", "online shoe store", "best footwear brand", "premium shoes", "designer sneakers"],
  openGraph: {
    title: "Zarwinto - Footwear Marketplace",
    description: "India's footwear marketplace for trusted brands at honest prices. Shop sneakers, boots, and casual footwear.",
    url: "https://zarwinto.com",
    siteName: "Zarwinto",
    type: "website",
    images: [
      {
        url: "https://zarwinto.com/favicon.ico",
        width: 1200,
        height: 630,
        alt: "Zarwinto - Footwear Marketplace",
      }
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Zarwinto - Footwear Marketplace",
    description: "India's footwear marketplace for trusted brands at honest prices. Shop sneakers, boots, and casual footwear.",
    images: ["https://zarwinto.com/favicon.ico"],
  },
  alternates: {
    canonical: "https://zarwinto.com",
  },
};

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [products, brands, categories, testimonials] = await Promise.all([
    getProducts(),
    getBrands(),
    getCategories(),
    getTestimonials(),
  ]);

  return (
    <HomeClient
      products={products}
      brands={brands}
      categories={categories}
      testimonials={testimonials}
    />
  );
}
