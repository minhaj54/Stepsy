'use client';

import React from 'react';
import Link from 'next/link';
import { Heart, Star } from 'lucide-react';
import { Product } from '../types';
import { useCart } from '../context/CartContext';
import ShimmerImage from './ShimmerImage';

interface ProductCardProps {
  product: Product;
  storeName?: string;
  showCod?: boolean;
}

function getSizeHint(product: Product): string | null {
  const inStockSizes = Array.from(
    new Set(
      (product.variants || [])
        .filter((v) => v.stock_quantity > 0 && v.size)
        .map((v) => v.size.trim())
    )
  )
    .map((s) => Number(s))
    .filter((n) => !Number.isNaN(n))
    .sort((a, b) => a - b);

  if (inStockSizes.length === 0) return null;
  if (inStockSizes.length === 1) return `Only UK ${inStockSizes[0]}`;
  return `UK ${inStockSizes[0]}–${inStockSizes[inStockSizes.length - 1]}`;
}

function toTitleCase(input: string): string {
  return (input || '').replace(/\b\w+/g, (w) => {
    if (w.length <= 2 && w === w.toUpperCase()) return w;
    return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
  });
}

export default function ProductCard({ product, storeName, showCod = true }: ProductCardProps) {
  const { wishlist, toggleWishlist } = useCart();
  const isWishlisted = wishlist.includes(product.id);

  const imageSrc = product.images?.[0] || '/images/home/need-running.jpg';
  const price = product.sale_price && product.sale_price < product.price ? product.sale_price : product.price;
  const mrp = product.price;
  const discount = mrp > price ? Math.round((1 - price / mrp) * 100) : 0;
  const title = toTitleCase(product.title);
  const sizeHint = getSizeHint(product);
  const hasRealRating = Number(product.rating) > 0 && Number(product.reviews_count) > 0;
  const altText = [
    product.brand_name,
    product.title,
    product.gender === 'male' ? 'Men' : product.gender === 'female' ? 'Women' : '',
    product.category_slug,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <Link
      href={`/product/${product.slug}`}
      className="group flex flex-col h-full rounded-[16px] overflow-hidden bg-white border border-border hover:border-primary/40 hover:shadow-[0_14px_34px_rgba(11,16,32,0.10)] hover:-translate-y-1 transition-all duration-300"
    >
      {/* Full-bleed edge-to-edge 4:5 image */}
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-brand-bg-soft">
        <ShimmerImage
          src={imageSrc}
          alt={altText}
          objectFit="cover"
          className="w-full h-full transition-transform duration-500 ease-out group-hover:scale-[1.06]"
        />

        {discount > 0 && (
          <span className="absolute top-2.5 left-2.5 bg-sale text-white text-[10px] sm:text-[11px] font-extrabold px-2.5 py-1 rounded-full shadow-sm">
            {discount}% OFF
          </span>
        )}

        <button
          type="button"
          aria-label={isWishlisted ? `Remove ${title} from wishlist` : `Add ${title} to wishlist`}
          aria-pressed={isWishlisted}
          className={`absolute top-2.5 right-2.5 h-8 w-8 sm:h-9 sm:w-9 rounded-full flex items-center justify-center shadow-sm backdrop-blur-sm transition-all active:scale-95 ${
            isWishlisted
              ? 'bg-sale text-white'
              : 'bg-white/90 text-brand-slate hover:text-sale hover:bg-white'
          }`}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
        >
          <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-current' : ''}`} />
        </button>

        {hasRealRating && (
          <div className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 rounded-full bg-white/95 backdrop-blur-sm px-2 py-0.5 shadow-sm">
            <span className="text-[11px] font-extrabold text-brand-ink">{product.rating.toFixed(1)}</span>
            <Star className="h-3 w-3 fill-accent text-accent" />
            <span className="text-[10px] font-medium text-brand-muted">({product.reviews_count})</span>
          </div>
        )}
      </div>

      {/* Tight, clean editorial metadata */}
      <div className="flex flex-1 flex-col p-3 sm:p-3.5">
        <div className="flex items-center justify-between gap-2 mb-0.5">
          <p className="text-[10px] sm:text-[11px] font-extrabold text-brand-slate uppercase tracking-[0.12em] truncate">
            {product.brand_name || 'Zarwinto'}
          </p>
          {showCod && (
            <span className="shrink-0 text-[9px] font-extrabold uppercase tracking-wide text-success bg-green-50 border border-green-200/80 px-1.5 py-0.5 rounded">
              COD
            </span>
          )}
        </div>

        <h3 className="text-[13px] sm:text-[14px] font-bold text-brand-ink leading-snug line-clamp-2 min-h-[2.45em] group-hover:text-primary transition-colors">
          {title}
        </h3>

        <div className="mt-2 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
          <span className="text-[15px] sm:text-base font-black text-brand-ink">
            ₹{price.toLocaleString('en-IN')}
          </span>
          {discount > 0 && (
            <>
              <span className="text-xs text-brand-muted line-through">
                ₹{mrp.toLocaleString('en-IN')}
              </span>
              <span className="text-[11px] font-bold text-sale">{discount}% off</span>
            </>
          )}
        </div>

        {(sizeHint || storeName) && (
          <div className="mt-auto pt-2.5 flex items-center justify-between gap-2 border-t border-border/60 text-[10px] sm:text-[11px]">
            {sizeHint ? (
              <span
                className={`shrink-0 font-bold ${
                  sizeHint.startsWith('Only') ? 'text-warning' : 'text-brand-slate'
                }`}
              >
                {sizeHint}
              </span>
            ) : (
              <span />
            )}
            {storeName && (
              <span className="text-brand-muted truncate text-right">
                {storeName}
              </span>
            )}
          </div>
        )}
      </div>
    </Link>
  );
}
