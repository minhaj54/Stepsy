'use client';

import React from 'react';
import Link from 'next/link';
import { Heart } from 'lucide-react';
import { Product } from '../types';
import ShimmerImage from './ShimmerImage';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const imageSrc = product.images?.[0] || 'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?auto=format&fit=crop&w=600';
  const price = product.sale_price || product.price;
  const mrp = product.price;
  const discount = product.sale_price ? Math.round((1 - product.sale_price / product.price) * 100) : 0;
  const title = (product.title || '').replace(/\b\w+/g, (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase());

  return (
    <Link
      href={`/product/${product.slug}`}
      className="group block rounded-[16px] overflow-hidden bg-card border border-border hover:shadow-[0_8px_30px_rgba(0,0,0,0.08)] hover:-translate-y-1 transition-all duration-300"
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-brand-bg-soft">
        <ShimmerImage
          src={imageSrc}
          alt={product.title}
          className="w-full h-full object-contain transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />
        <button
          type="button"
          aria-label="Wishlist"
          className="absolute top-2 right-2 h-8 w-8 rounded-full bg-white/90 text-brand-slate flex items-center justify-center shadow-sm"
          onClick={(e) => e.preventDefault()}
        >
          <Heart className="h-4 w-4" />
        </button>
        {discount > 0 && (
          <span className="absolute top-2 left-2 bg-sale text-white text-xs font-bold px-2 py-1 rounded-full">
            {discount}% OFF
          </span>
        )}
      </div>
      <div className="p-3 sm:p-4">
        <p className="text-[12px] font-bold text-brand-slate uppercase tracking-wider mb-1 truncate">
          {product.brand_name}
        </p>
        <h3 className="text-[15px] font-bold text-brand-ink line-clamp-2 mb-1.5">
          {title}
        </h3>
        <div className="flex items-baseline gap-2">
          <span className="text-base font-black text-brand-ink">₹{price}</span>
          {discount > 0 && (
            <>
              <span className="text-sm text-brand-muted line-through">₹{mrp}</span>
              <span className="text-xs font-bold text-sale">{discount}% off</span>
            </>
          )}
        </div>
      </div>
    </Link>
  );
}
