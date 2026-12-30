import React, { Suspense } from 'react';
import ShopContent from '../shop/ShopContent';
import { getProducts, getBrands, getCategories } from '../../lib/data/products';

export const metadata = {
  title: "Men's Shoes Online – Sneakers, Sports & Formal | Zarwinto",
  description: "Shop men's footwear online in India – sneakers, running, casual and formal shoes from trusted brands. COD available, free shipping over ₹999, easy size exchange.",
  alternates: { canonical: 'https://www.zarwinto.com/men' },
};

export const dynamic = 'force-dynamic';

export default async function MenPage() {
  const [products, brands, categories] = await Promise.all([
    getProducts(),
    getBrands(),
    getCategories(),
  ]);
  const menProducts = products.filter((p) => !p.gender || p.gender === 'male' || p.gender === 'unisex');
  return (
    <Suspense fallback={null}>
      <ShopContent products={menProducts} brands={brands} categories={categories} />
    </Suspense>
  );
}