import React, { Suspense } from 'react';
import ShopContent from '../shop/ShopContent';
import { getProducts, getBrands, getCategories } from '../../lib/data/products';

export const metadata = {
  title: "Women's Shoes Online – Sneakers & Walking Shoes | Zarwinto",
  description: "Shop women's footwear online in India – sneakers, walking, casual and formal shoes from trusted brands. COD available, free shipping over ₹999, easy size exchange.",
  alternates: { canonical: 'https://www.zarwinto.com/women' },
};

export const dynamic = 'force-dynamic';

export default async function WomenPage() {
  const [products, brands, categories] = await Promise.all([
    getProducts(),
    getBrands(),
    getCategories(),
  ]);
  const womenProducts = products.filter((p) => !p.gender || p.gender === 'female' || p.gender === 'unisex');
  return (
    <Suspense fallback={null}>
      <ShopContent products={womenProducts} brands={brands} categories={categories} />
    </Suspense>
  );
}