'use client';

import React, { useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import FashionBanner from '../components/FashionBanner';
import ProductCard from '../components/ProductCard';
import {
  ArrowRight,
  Star,
  Truck,
  ShieldCheck,
  RefreshCw,
  Tag,
  ChevronLeft,
  ChevronRight,
  Footprints,
  Activity,
  GraduationCap,
  Briefcase,
  Sun,
  Umbrella,
  Target,
  MessageCircle,
  CheckCircle2,
  Ruler,
  Package,
  Sparkles,
} from 'lucide-react';
import { Product, Brand, Category, Store, BlogPost } from '../types';
import { featuredBrands } from '../data/featuredBrands';
import { FREE_SHIPPING_THRESHOLD, DELIVERY_TIME_PROMISE, SHIPPING_FEE_BELOW_THRESHOLD } from '../lib/shipping';
import { RETURN_WINDOW_DAYS } from '../lib/returns';
import { SIZE_CONVERSION_TABLE } from '../lib/sizes';
import type { Testimonial } from '../lib/data/products';

interface HomeClientProps {
  products: Product[];
  categories: Category[];
  brands: Brand[];
  testimonials?: Testimonial[];
  stores: Store[];
  blogPosts: BlogPost[];
}

interface ProductRailProps {
  title: string;
  eyebrow: string;
  viewAllHref: string;
  products: Product[];
  storeNameById: Map<string, string>;
}

function ProductRail({ title, eyebrow, viewAllHref, products, storeNameById }: ProductRailProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scrollByAmount = (direction: 'left' | 'right') => {
    const el = scrollRef.current;
    if (!el) return;
    const distance = Math.max(280, Math.round(el.clientWidth * 0.75));
    el.scrollBy({ left: direction === 'left' ? -distance : distance, behavior: 'smooth' });
  };

  return (
    <div>
      <div className="flex items-end justify-between gap-4 mb-5">
        <div>
          <h2 className="mt-1 text-2xl sm:text-3xl font-black text-brand-ink tracking-tight">
            {title}
          </h2>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden md:flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => scrollByAmount('left')}
              aria-label={`Scroll ${title} left`}
              className="h-9 w-9 rounded-full border border-border bg-white text-brand-ink hover:border-primary hover:text-primary flex items-center justify-center transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollByAmount('right')}
              aria-label={`Scroll ${title} right`}
              className="h-9 w-9 rounded-full border border-border bg-white text-brand-ink hover:border-primary hover:text-primary flex items-center justify-center transition-colors"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
          <Link
            href={viewAllHref}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:text-primary-hover px-3.5 py-1.5 rounded-full bg-primary/5 hover:bg-primary/10 transition-colors"
          >
            View All
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex gap-3 sm:gap-4 overflow-x-auto pb-2 snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden -mx-4 px-4 sm:mx-0 sm:px-0"
      >
        {products.map((product) => (
          <div
            key={product.id}
            className="w-[68vw] max-w-[240px] sm:w-[230px] lg:w-[260px] shrink-0 snap-start"
          >
            <ProductCard
              product={product}
              storeName={product.store_id ? storeNameById.get(product.store_id) : undefined}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

// Verified high-resolution imagery already present in the repo / local generated assets
const LIFESTYLE_MEDIA = {
  bannerMen: '/images/home/banner-men.jpg',
  bannerWomen: '/images/home/banner-women.jpg',
  running: '/images/home/need-running.jpg',
  formal: '/images/home/need-formal.jpg',
  sandals: '/images/home/need-sandals.jpg',
  monsoon: '/images/home/need-monsoon.jpg',
  streetSneakers: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&q=85&w=1200',
  casualWalk: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&q=85&w=1200',
  bootsDark: 'https://images.unsplash.com/photo-1608256246200-53e635b5b65f?auto=format&fit=crop&q=85&w=1200',
  outdoorBoots: 'https://images.unsplash.com/photo-1520639888713-7851133b1ed0?auto=format&fit=crop&q=85&w=1200',
  sportTrack: 'https://images.unsplash.com/photo-1460353581641-37baddab0fa2?auto=format&fit=crop&q=85&w=1200',
  classicFormal: 'https://images.unsplash.com/photo-1614252329309-de466b039401?auto=format&fit=crop&q=85&w=1200',
  canvasCasual: 'https://images.unsplash.com/photo-1607522370275-f14206abe5d3?auto=format&fit=crop&q=85&w=1200',
  whiteTrainer: 'https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&q=85&w=1200',
  sneakerWall: 'https://images.unsplash.com/photo-1556906781-9a412961c28c?auto=format&fit=crop&q=85&w=1600',
  brownDerby: 'https://images.unsplash.com/photo-1449505278894-297fdb3edbc1?auto=format&fit=crop&q=85&w=1600',
  modelStreet: '/images/home/models/street-style.jpg',
  modelEditorial: '/images/home/models/editorial-woman.jpg',
  modelCity: '/images/home/models/city-fashion.jpg',
  modelCasual: '/images/home/models/casual-man.jpg',
  modelWomen: '/images/home/models/women-casual.jpg',
};

const NEED_DEFINITIONS = [
  {
    key: 'walking',
    label: 'Daily Walking',
    href: '/shop?category=casual',
    matchSlugs: ['casual', 'walking', 'sneakers'],
    image: LIFESTYLE_MEDIA.bannerWomen,
    fallbackImage: LIFESTYLE_MEDIA.whiteTrainer,
    Icon: Footprints,
  },
  {
    key: 'running',
    label: 'Running & Sports',
    href: '/shop?category=sports',
    matchSlugs: ['sports', 'running', 'athletic'],
    image: LIFESTYLE_MEDIA.running,
    fallbackImage: LIFESTYLE_MEDIA.sportTrack,
    Icon: Activity,
  },
  {
    key: 'college',
    label: 'College & Casual',
    href: '/shop?category=sneakers',
    matchSlugs: ['sneakers', 'casual'],
    image: LIFESTYLE_MEDIA.casualWalk,
    fallbackImage: LIFESTYLE_MEDIA.bannerMen,
    Icon: GraduationCap,
  },
  {
    key: 'formal',
    label: 'Office Formals',
    href: '/shop?category=formal',
    matchSlugs: ['formal', 'loafers'],
    image: LIFESTYLE_MEDIA.formal,
    fallbackImage: LIFESTYLE_MEDIA.classicFormal,
    Icon: Briefcase,
  },
  {
    key: 'sandals',
    label: 'Sandals & Slippers',
    href: '/shop?category=sandals',
    matchSlugs: ['sandals', 'slippers', 'slides'],
    image: LIFESTYLE_MEDIA.sandals,
    fallbackImage: LIFESTYLE_MEDIA.monsoon,
    Icon: Sun,
  },
  {
    key: 'monsoon',
    label: 'Monsoon Ready',
    href: '/shop?category=clogs',
    matchSlugs: ['clogs', 'slides', 'slippers', 'sandals'],
    image: LIFESTYLE_MEDIA.monsoon,
    fallbackImage: LIFESTYLE_MEDIA.sandals,
    Icon: Umbrella,
  },
];

const CATEGORY_DEFINITIONS = [
  { slug: 'sneakers', label: 'Sneakers', image: LIFESTYLE_MEDIA.bannerMen, fallbackImage: LIFESTYLE_MEDIA.streetSneakers },
  { slug: 'sports', label: 'Sports', image: LIFESTYLE_MEDIA.sportTrack, fallbackImage: LIFESTYLE_MEDIA.running },
  { slug: 'casual', label: 'Casuals', image: LIFESTYLE_MEDIA.canvasCasual, fallbackImage: LIFESTYLE_MEDIA.bannerWomen },
  { slug: 'formal', label: 'Formals', image: LIFESTYLE_MEDIA.classicFormal, fallbackImage: LIFESTYLE_MEDIA.formal },
  { slug: 'boots', label: 'Boots', image: LIFESTYLE_MEDIA.bootsDark, fallbackImage: LIFESTYLE_MEDIA.outdoorBoots },
  { slug: 'sandals', label: 'Sandals', image: LIFESTYLE_MEDIA.sandals, fallbackImage: LIFESTYLE_MEDIA.monsoon },
  { slug: 'slippers', label: 'Slippers', image: LIFESTYLE_MEDIA.bannerWomen, fallbackImage: LIFESTYLE_MEDIA.sandals },
  { slug: 'clogs', label: 'Clogs & Slides', image: LIFESTYLE_MEDIA.monsoon, fallbackImage: LIFESTYLE_MEDIA.sandals },
];

const LOOKBOOK_DROPS = [
  {
    eyebrow: 'STREET EDIT',
    title: 'Everyday Sneakers',
    subtitle: 'Clean silhouettes built for college, cafés & city walks.',
    href: '/shop?category=sneakers',
    cta: 'Shop Sneakers',
    image: LIFESTYLE_MEDIA.modelStreet,
    fallback: LIFESTYLE_MEDIA.bannerMen,
    span: 'lg:col-span-5',
  },
  {
    eyebrow: 'MOVE FAST',
    title: 'Run & Train',
    subtitle: 'Breathable uppers & honest cushioning for daily miles.',
    href: '/shop?category=sports',
    cta: 'Shop Sports',
    image: LIFESTYLE_MEDIA.modelCasual,
    fallback: LIFESTYLE_MEDIA.sportTrack,
    span: 'lg:col-span-4',
  },
  {
    eyebrow: 'WORKWEAR',
    title: 'Sharp Formals',
    subtitle: 'Polished pairs that go from Monday desk to weekend dinner.',
    href: '/shop?category=formal',
    cta: 'Shop Formals',
    image: LIFESTYLE_MEDIA.modelEditorial,
    fallback: LIFESTYLE_MEDIA.classicFormal,
    span: 'lg:col-span-3',
  },
];

const STYLE_GALLERY = [
  { image: LIFESTYLE_MEDIA.modelStreet, fallback: LIFESTYLE_MEDIA.streetSneakers, label: 'Street Edit', href: '/shop?gender=female' },
  { image: LIFESTYLE_MEDIA.modelCity, fallback: LIFESTYLE_MEDIA.bannerWomen, label: 'City Weekend', href: '/shop?category=casual' },
  { image: LIFESTYLE_MEDIA.modelWomen, fallback: LIFESTYLE_MEDIA.whiteTrainer, label: 'Soft Daytime', href: '/shop?gender=female' },
  { image: LIFESTYLE_MEDIA.modelCasual, fallback: LIFESTYLE_MEDIA.bannerMen, label: 'Modern Casual', href: '/shop?gender=male' },
  { image: LIFESTYLE_MEDIA.modelEditorial, fallback: LIFESTYLE_MEDIA.classicFormal, label: 'Editorial Style', href: '/shop?category=formal' },
  { image: LIFESTYLE_MEDIA.casualWalk, fallback: LIFESTYLE_MEDIA.streetSneakers, label: 'Everyday Steps', href: '/shop?category=sneakers' },
];

export default function HomeClient({
  products,
  categories,
  brands,
  testimonials = [],
  stores,
  blogPosts,
}: HomeClientProps) {
  const verifiedTestimonials = useMemo(
    () => testimonials.filter((t) => (t as Testimonial & { verified?: boolean }).verified),
    [testimonials]
  );

  const [activeTab, setActiveTab] = useState('All');
  const [currentReview, setCurrentReview] = useState(0);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const markBroken = (src: string) => {
    setBrokenImages((prev) => (prev[src] ? prev : { ...prev, [src]: true }));
  };

  const resolveImg = (primary: string, fallback: string) =>
    brokenImages[primary] ? fallback : primary;

  const storeNameById = useMemo(() => {
    const map = new Map<string, string>();
    stores.forEach((s) => map.set(s.id, s.name));
    return map;
  }, [stores]);

  const startingPrice = useMemo(() => {
    if (!products.length) return 0;
    return Math.min(...products.map((p) => p.sale_price || p.price));
  }, [products]);

  const heroProduct = useMemo(
    () => products.find((p) => p.featured) || products[0],
    [products]
  );

  // Use-case tiles ("Shop by Need")
  const needTiles = useMemo(() => {
    return NEED_DEFINITIONS.map((def) => {
      const matches = products.filter((p) => def.matchSlugs.includes((p.category_slug || '').toLowerCase()));
      const from = matches.length ? Math.min(...matches.map((p) => p.sale_price || p.price)) : 0;
      const categoryImg = categories.find((c) => def.matchSlugs.includes((c.slug || '').toLowerCase()) && c.image)?.image;
      const finalImg = !brokenImages[def.image]
        ? def.image
        : !brokenImages[def.fallbackImage]
        ? def.fallbackImage
        : categoryImg || matches[0]?.images?.[0] || '';
      return { ...def, count: matches.length, from, displayImage: finalImg };
    }).filter((tile) => tile.count >= 4);
  }, [products, categories, brokenImages]);

  // Price buckets (>= 8 real products)
  const priceBuckets = useMemo(() => {
    return [699, 999, 1499, 1999]
      .map((max) => {
        const matches = products.filter((p) => (p.sale_price || p.price) <= max);
        return { max, count: matches.length };
      })
      .filter((bucket) => bucket.count >= 8);
  }, [products]);

  // Real available UK sizes 5–12
  const availableSizes = useMemo(() => {
    return Array.from(
      new Set(
        products
          .flatMap((p) => p.variants || [])
          .filter((v) => v.stock_quantity > 0)
          .map((v) => v.size)
      )
    )
      .filter((s) => s && !Number.isNaN(Number(s)))
      .map(Number)
      .filter((n) => n >= 5 && n <= 12)
      .sort((a, b) => a - b);
  }, [products]);

  const categoryScrollRef = useRef<HTMLDivElement>(null);

  const scrollCategories = (direction: 'left' | 'right') => {
    const el = categoryScrollRef.current;
    if (!el) return;
    const distance = Math.max(260, Math.round(el.clientWidth * 0.7));
    el.scrollBy({ left: direction === 'left' ? -distance : distance, behavior: 'smooth' });
  };

  // Fetch ALL real categories dynamically (excluding "others", renaming "crocs" -> "Clogs & Slides")
  const categoryTiles = useMemo(() => {
    const fallbackBySlug = new Map(CATEGORY_DEFINITIONS.map((d) => [d.slug, d]));
    const source = categories.length > 0
      ? categories
      : CATEGORY_DEFINITIONS.map((d) => ({ id: d.slug, slug: d.slug, name: d.label, image: d.image }));

    return source
      .filter((cat) => (cat.slug || '').toLowerCase() !== 'others')
      .map((cat) => {
        const slug = (cat.slug || '').toLowerCase();
        const def = fallbackBySlug.get(slug);
        const label = slug === 'crocs' ? 'Clogs & Slides' : (cat.name || def?.label || slug);
        const matches = products.filter((p) => (p.category_slug || '').toLowerCase() === slug);
        const candidates = [cat.image, matches[0]?.images?.[0], def?.image, def?.fallbackImage, LIFESTYLE_MEDIA.bannerMen]
          .filter((url): url is string => Boolean(url));
        const displayImage = candidates.find((url) => !brokenImages[url]) || LIFESTYLE_MEDIA.bannerMen;
        return {
          id: cat.id || slug,
          slug: cat.slug,
          label,
          count: matches.length,
          from: matches.length ? Math.min(...matches.map((p) => p.sale_price || p.price)) : 0,
          primaryImage: candidates[0] || LIFESTYLE_MEDIA.bannerMen,
          displayImage,
        };
      });
  }, [products, categories, brokenImages]);

  // Stable cross-section deduplication
  const tabs = ['All', 'Men', 'Women', 'Sneakers', 'Formals'];
  const hasSalesBestsellers = useMemo(() => products.some((p) => p.bestSeller), [products]);

  const { bestsellerPool, brandRail, under999Products, newArrivalProducts } = useMemo(() => {
    const usedIds = new Set<string>();

    const initialBestsellers = products
      .filter((p) => (hasSalesBestsellers ? p.bestSeller : p.featured))
      .slice(0, 8);
    const pool = initialBestsellers.length >= 4 ? initialBestsellers : products.slice(0, 8);
    pool.forEach((p) => usedIds.add(p.id));

    const brandRailItems = products.filter((p) => !usedIds.has(p.id)).slice(0, 8);
    brandRailItems.forEach((p) => usedIds.add(p.id));

    const under999Items = products
      .filter((p) => !usedIds.has(p.id) && (p.sale_price || p.price) <= 999)
      .slice(0, 8);
    under999Items.forEach((p) => usedIds.add(p.id));

    const newArrivalItems = [...products]
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .filter((p) => !usedIds.has(p.id))
      .slice(0, 8);

    return {
      bestsellerPool: pool,
      brandRail: brandRailItems,
      under999Products: under999Items,
      newArrivalProducts: newArrivalItems,
    };
  }, [products, hasSalesBestsellers]);

  const visibleBestsellers = useMemo(() => {
    const match = (p: Product) => {
      if (activeTab === 'Men') return p.gender === 'male' || p.gender === 'unisex';
      if (activeTab === 'Women') return p.gender === 'female' || p.gender === 'unisex';
      if (activeTab === 'Sneakers') return (p.category_slug || '').toLowerCase() === 'sneakers';
      if (activeTab === 'Formals') return (p.category_slug || '').toLowerCase() === 'formal';
      return true;
    };
    if (activeTab === 'All') return bestsellerPool;
    const fromPool = bestsellerPool.filter(match);
    return fromPool.length >= 4 ? fromPool.slice(0, 8) : products.filter(match).slice(0, 8);
  }, [activeTab, bestsellerPool, products]);

  // Stocked brand tiles
  const brandTiles = useMemo(() => {
    const brandProductMap = new Map<string, Product[]>();
    products.forEach((p) => {
      const list = brandProductMap.get(p.brand_id) || [];
      list.push(p);
      brandProductMap.set(p.brand_id, list);
    });
    const logoBySlug = new Map(featuredBrands.map((b) => [b.slug, b.logo]));
    return brands
      .map((brand) => {
        const list = brandProductMap.get(brand.id) || [];
        return {
          brand,
          count: list.length,
          from: list.length ? Math.min(...list.map((p) => p.sale_price || p.price)) : 0,
          logo: logoBySlug.get(brand.slug) || brand.logo,
        };
      })
      .filter((tile) => tile.count >= 1)
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
  }, [products, brands]);

  const menBannerStats = useMemo(() => {
    const list = products.filter((p) => p.gender === 'male' || p.gender === 'unisex');
    return {
      count: list.length,
      from: list.length ? Math.min(...list.map((p) => p.sale_price || p.price)) : 0,
    };
  }, [products]);

  const womenBannerStats = useMemo(() => {
    const list = products.filter((p) => p.gender === 'female' || p.gender === 'unisex');
    return {
      count: list.length,
      from: list.length ? Math.min(...list.map((p) => p.sale_price || p.price)) : 0,
    };
  }, [products]);

  return (
    <div className="w-full flex flex-col bg-background">
      {/* 2. FULL-BLEED LIFESTYLE HERO CAROUSEL */}
      <FashionBanner heroProduct={heroProduct} startingPrice={startingPrice} />

      {/* 3. TRUST STRIP (Elevated editorial bar) */}
      <section className="reveal bg-white py-6 sm:py-8 border-b border-border">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {[
              {
                href: '/faq',
                Icon: ShieldCheck,
                title: '100% Genuine',
                desc: 'Verified partner stores only',
                iconWrap: 'bg-emerald-50 text-success group-hover:bg-success group-hover:text-white',
              },
              {
                href: '/shop',
                Icon: Tag,
                title: 'Honest Prices',
                desc: 'Real MRP, zero fake discounts',
                iconWrap: 'bg-indigo-50 text-primary group-hover:bg-primary group-hover:text-white',
              },
              {
                href: '/shipping',
                Icon: Truck,
                title: `COD + Free Ship ₹${FREE_SHIPPING_THRESHOLD}+`,
                desc: 'UPI, cards & Cash on Delivery',
                iconWrap: 'bg-sky-50 text-sky-600 group-hover:bg-sky-600 group-hover:text-white',
              },
              {
                href: '/returns',
                Icon: RefreshCw,
                title: `${RETURN_WINDOW_DAYS}-Day Easy Exchange`,
                desc: 'Free pickup for wrong sizes',
                iconWrap: 'bg-orange-50 text-accent group-hover:bg-accent group-hover:text-white',
              },
            ].map(({ href, Icon, title, desc, iconWrap }) => (
              <Link
                key={title}
                href={href}
                className="group flex flex-col sm:flex-row items-start gap-3 rounded-2xl border border-border bg-white p-3.5 sm:p-4 hover:border-primary/40 hover:shadow-lg transition-all"
              >
                <div className={`p-2.5 rounded-xl shrink-0 transition-colors ${iconWrap}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-extrabold text-brand-ink leading-snug">{title}</h3>
                  <p className="mt-0.5 text-xs text-brand-slate leading-relaxed">{desc}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3.5. LIFESTYLE LOOKBOOK */}
      <section className="reveal bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6 sm:mb-8">
            <div>
              <span className="text-xs font-black uppercase tracking-[0.2em] text-primary">
                Zarwinto Lookbook
              </span>
              <h2 className="mt-2 text-2xl sm:text-3xl lg:text-4xl font-black text-brand-ink tracking-tight">
                Style for every side of your day
              </h2>
            </div>
            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:text-primary-hover shrink-0"
            >
              Explore the collection
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-5">
            {LOOKBOOK_DROPS.map((drop) => (
              <Link
                key={drop.title}
                href={drop.href}
                className={`group relative overflow-hidden rounded-3xl bg-[#0B1020] min-h-[420px] sm:min-h-[500px] md:col-span-4 ${drop.span}`}
              >
                <img
                  src={resolveImg(drop.image, drop.fallback)}
                  alt={drop.title}
                  loading="lazy"
                  onError={() => markBroken(drop.image)}
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B1020]/95 via-[#0B1020]/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 text-white">
                  <span className="text-[10px] font-black uppercase tracking-[0.22em] text-[#FDBA74]">
                    {drop.eyebrow}
                  </span>
                  <h3 className="mt-2 text-2xl sm:text-3xl font-black tracking-tight">
                    {drop.title}
                  </h3>
                  <p className="mt-2 max-w-sm text-sm text-white/80 leading-relaxed">
                    {drop.subtitle}
                  </p>
                  <span className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-black text-brand-ink transition-transform group-hover:-translate-y-0.5">
                    {drop.cta}
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 4. SHOP BY NEED (Full-bleed portrait lifestyle tiles) */}
      {needTiles.length > 0 && (
        <section className="reveal bg-gradient-to-b from-[#F5F7FF] to-white py-10 sm:py-16 border-t border-border">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6 sm:mb-8">
              <div>
                <h2 className="mt-1 text-2xl sm:text-3xl font-black text-brand-ink tracking-tight">
                  What are you shopping for?
                </h2>
              </div>
              <Link
                href="/shop"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:text-primary-hover shrink-0"
              >
                Browse all styles
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
              {needTiles.map((tile) => (
                <Link
                  key={tile.key}
                  href={tile.href}
                  className="group relative overflow-hidden rounded-2xl bg-[#0B1020] shadow-md hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 aspect-[3/4]"
                >
                  {tile.displayImage && (
                    <img
                      src={tile.displayImage}
                      alt={tile.label}
                      loading="lazy"
                      onError={() => markBroken(tile.image)}
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B1020]/90 via-[#0B1020]/25 to-transparent" />
                  <div className="relative h-full flex flex-col justify-end p-3.5 text-white">
                    <div className="inline-flex items-center justify-center h-8 w-8 rounded-lg bg-white/20 backdrop-blur-md mb-2">
                      <tile.Icon className="h-4 w-4 text-white" />
                    </div>
                    <h3 className="text-sm font-extrabold leading-tight">{tile.label}</h3>
                    <p className="mt-1 text-[11px] font-bold text-white/85 flex items-center gap-1">
                      From ₹{tile.from.toLocaleString('en-IN')}
                      <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 5. SHOP BY PRICE + SHOP YOUR SIZE (Full-bleed photographic campaign panels) */}
      {(priceBuckets.length > 0 || availableSizes.length > 0) && (
        <section className="reveal bg-white py-10 sm:py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
              {priceBuckets.length > 0 && (
                <div className="relative overflow-hidden rounded-3xl bg-[#0B1020] p-6 sm:p-8 text-white min-h-[300px] flex flex-col justify-between">
                  <img
                    src={resolveImg(LIFESTYLE_MEDIA.canvasCasual, LIFESTYLE_MEDIA.streetSneakers)}
                    alt="Everyday sneakers under honest budgets"
                    loading="lazy"
                    onError={() => markBroken(LIFESTYLE_MEDIA.canvasCasual)}
                    className="absolute inset-0 w-full h-full object-cover opacity-45"
                  />
                  <div className="absolute inset-0 bg-gradient-to-br from-[#0B1020]/90 via-primary/70 to-[#0B1020]/80" />
                  <div className="relative">
                    <span className="inline-block rounded-full bg-white/15 backdrop-blur-sm px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.18em]">
                      Honest Budget Picks
                    </span>
                    <h3 className="mt-2.5 text-2xl sm:text-3xl font-black tracking-tight">
                      Shop by Price
                    </h3>
                    <p className="text-sm text-white/80 mt-1">
                      Real MRP. Pick a budget and see only pairs that fit it.
                    </p>
                  </div>
                  <div className="relative mt-6 grid grid-cols-2 gap-2.5 sm:gap-3">
                    {priceBuckets.map((bucket) => (
                      <Link
                        key={bucket.max}
                        href={`/shop?maxPrice=${bucket.max}`}
                        className="group rounded-2xl border border-white/25 bg-white/10 hover:bg-white backdrop-blur-md px-4 py-3.5 transition-all hover:-translate-y-0.5"
                      >
                        <span className="block text-[11px] font-bold text-white/75 group-hover:text-brand-slate">
                          Under
                        </span>
                        <span className="block text-xl font-black text-white group-hover:text-primary transition-colors">
                          ₹{bucket.max.toLocaleString('en-IN')}
                        </span>
                        <span className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-semibold text-white/75 group-hover:text-brand-muted">
                          {bucket.count} styles <ArrowRight className="h-3 w-3" />
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {availableSizes.length > 0 && (
                <div className="relative overflow-hidden rounded-3xl bg-[#0B1020] text-white p-6 sm:p-8 min-h-[300px] flex flex-col justify-between">
                  <img
                    src={resolveImg(LIFESTYLE_MEDIA.outdoorBoots, LIFESTYLE_MEDIA.bootsDark)}
                    alt="Find shoes in your exact UK size"
                    loading="lazy"
                    onError={() => markBroken(LIFESTYLE_MEDIA.outdoorBoots)}
                    className="absolute inset-0 w-full h-full object-cover opacity-40"
                  />
                  <div className="absolute inset-0 bg-gradient-to-br from-[#0B1020]/92 via-[#0B1020]/75 to-accent/55" />
                  <div className="relative">
                    <span className="inline-block rounded-full bg-accent/25 border border-accent/40 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#FED7AA]">
                      In-Stock Sizes Only
                    </span>
                    <h3 className="mt-2.5 text-2xl sm:text-3xl font-black tracking-tight">
                      Shop Your Size
                    </h3>
                    <p className="text-sm text-white/80 mt-1">
                      No more &ldquo;size not available&rdquo;. Tap your UK size to see only pairs ready to ship.
                    </p>
                  </div>
                  <div className="relative mt-6">
                    <div className="flex flex-wrap gap-2">
                      {availableSizes.map((size) => (
                        <Link
                          key={size}
                          href={`/shop?size=${size}`}
                          className="h-11 min-w-[58px] px-3 inline-flex items-center justify-center rounded-xl border border-white/30 bg-white/10 backdrop-blur-sm text-sm font-extrabold text-white hover:bg-accent hover:border-accent transition-all active:scale-95"
                        >
                          UK {size}
                        </Link>
                      ))}
                    </div>
                    <div className="mt-5 flex flex-wrap items-center gap-4">
                      <Link
                        href="/size-guide"
                        className="inline-flex items-center gap-1.5 text-sm font-bold text-white hover:text-[#FDBA74] transition-colors"
                      >
                        <Ruler className="h-4 w-4" />
                        Size Guide →
                      </Link>
                      <a
                        href="https://wa.me/918130895802?text=Hi%20Zarwinto%2C%20I%20need%20help%20picking%20my%20UK%20size."
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-white/85 hover:text-white transition-colors"
                      >
                        <MessageCircle className="h-4 w-4 text-whatsapp" />
                        WhatsApp Fit Help
                      </a>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* 6. SHOP BY CATEGORY (Circular Carousel) */}
      {categoryTiles.length > 0 && (
        <section className="reveal bg-gradient-to-b from-[#F5F7FF] to-white py-12 sm:py-16 border-t border-border">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between gap-3 mb-7 sm:mb-9">
              <div>
                <h2 className="mt-1 text-2xl sm:text-3xl font-black text-brand-ink tracking-tight">
                  Shop by Category
                </h2>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <div className="hidden md:flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => scrollCategories('left')}
                    aria-label="Scroll categories left"
                    className="h-9 w-9 rounded-full border border-border bg-white text-brand-ink hover:border-primary hover:text-primary flex items-center justify-center transition-colors"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollCategories('right')}
                    aria-label="Scroll categories right"
                    className="h-9 w-9 rounded-full border border-border bg-white text-brand-ink hover:border-primary hover:text-primary flex items-center justify-center transition-colors"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
                <Link
                  href="/shop"
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:text-primary-hover px-3.5 py-1.5 rounded-full bg-primary/5 hover:bg-primary/10 transition-colors"
                >
                  View All
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            <div
              ref={categoryScrollRef}
              className="flex gap-4 sm:gap-6 lg:gap-7 overflow-x-auto pb-3 snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden -mx-4 px-4 sm:mx-0 sm:px-0"
            >
              {categoryTiles.map((tile) => (
                <Link
                  key={tile.id}
                  href={`/shop?category=${encodeURIComponent(tile.slug)}`}
                  className="group shrink-0 snap-start flex flex-col items-center text-center w-[98px] sm:w-[126px] lg:w-[144px]"
                >
                  <div className="relative w-full aspect-square rounded-full p-1 bg-gradient-to-br from-primary/35 via-white to-accent/40 group-hover:from-primary group-hover:to-accent transition-all duration-300 shadow-sm group-hover:shadow-lg group-hover:-translate-y-1">
                    <div className="w-full h-full rounded-full overflow-hidden bg-brand-bg-soft border-2 border-white">
                      <img
                        src={tile.displayImage}
                        alt={tile.label}
                        loading="lazy"
                        onError={() => markBroken(tile.displayImage)}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                    </div>
                  </div>
                  <h3 className="mt-3 text-xs sm:text-sm font-extrabold text-brand-ink group-hover:text-primary transition-colors leading-snug line-clamp-2">
                    {tile.label}
                  </h3>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 7. BESTSELLERS / POPULAR RIGHT NOW (Tabbed Grid) */}
      {bestsellerPool.length > 0 && (
        <section className="reveal bg-white py-12 sm:py-16 border-y border-border">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
              <div>
                <h2 className="mt-1 text-2xl sm:text-3xl font-black text-brand-ink tracking-tight">
                  {hasSalesBestsellers ? 'Bestsellers on Zarwinto' : 'Popular Right Now'}
                </h2>
              </div>
              <Link
                href="/shop"
                className="shrink-0 inline-flex items-center gap-1.5 text-sm font-bold text-white bg-primary hover:bg-primary-hover rounded-full px-5 py-2.5 shadow-sm transition-colors"
              >
                View All
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div
              role="tablist"
              aria-label="Filter popular footwear"
              className="flex gap-2 overflow-x-auto pb-3 mb-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {tabs.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab}
                  onClick={() => setActiveTab(tab)}
                  className={`shrink-0 px-5 py-2 rounded-full text-sm font-bold transition-all ${
                    activeTab === tab
                      ? 'bg-brand-ink text-white shadow-md'
                      : 'bg-brand-bg-soft text-brand-slate border border-border hover:border-primary/40 hover:text-primary'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {visibleBestsellers.length > 0 ? (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
                {visibleBestsellers.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    storeName={product.store_id ? storeNameById.get(product.store_id) : undefined}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-border bg-brand-bg-soft py-12 px-4 text-center">
                <p className="text-sm font-semibold text-brand-slate">
                  No products in {activeTab} right now. Try another tab or explore the full catalogue.
                </p>
              </div>
            )}
          </div>
        </section>
      )}

      {/* 8. SHOP BY BRAND + BRAND RAIL */}
      {brandTiles.length > 0 && (
        <section className="reveal bg-gradient-to-b from-[#F5F7FF] via-white to-[#FFF7ED]/50 py-12 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="relative overflow-hidden rounded-3xl bg-[#0B1020] p-6 sm:p-10 mb-8 text-white">
              <img
                src={resolveImg(LIFESTYLE_MEDIA.sneakerWall, LIFESTYLE_MEDIA.running)}
                alt="Curated footwear brand wall"
                loading="lazy"
                onError={() => markBroken(LIFESTYLE_MEDIA.sneakerWall)}
                className="absolute inset-0 w-full h-full object-cover opacity-35"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#0B1020]/90 via-[#0B1020]/60 to-primary/50" />
              <div className="relative flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <h2 className="mt-1 text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight">
                    Shop by Brand
                  </h2>
                  <p className="mt-1.5 text-sm text-white/80 max-w-lg">
                    100% genuine pairs sourced directly from verified Indian footwear partner stores.
                  </p>
                </div>
                <Link
                  href="/shop"
                  className="shrink-0 inline-flex items-center gap-1.5 rounded-full bg-white text-brand-ink hover:bg-brand-bg-soft px-5 py-2.5 text-sm font-extrabold transition-colors"
                >
                  View all brands
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="relative mt-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
                {brandTiles.map(({ brand, count, from, logo }) => (
                  <Link
                    key={brand.id}
                    href={`/shop?brand=${brand.slug}`}
                    className="group rounded-2xl bg-white p-4 text-center shadow-lg hover:-translate-y-1 transition-all duration-300"
                  >
                    <div className="h-12 flex items-center justify-center px-2">
                      {logo ? (
                        <img
                          src={logo}
                          alt={brand.name}
                          loading="lazy"
                          className="max-h-10 w-auto max-w-full object-contain"
                        />
                      ) : (
                        <span className="text-xl font-black text-primary">{brand.name.charAt(0)}</span>
                      )}
                    </div>
                    <h3 className="mt-2 text-sm font-extrabold text-brand-ink group-hover:text-primary transition-colors">
                      {brand.name}
                    </h3>
                    <p className="text-[11px] text-brand-muted mt-0.5">
                      {count} styles · From ₹{from.toLocaleString('en-IN')}
                    </p>
                  </Link>
                ))}
              </div>
            </div>

            {brandRail.length >= 4 && (
              <div className="mt-10">
                <ProductRail
                  eyebrow="Curated mix"
                  title="From brands you trust"
                  viewAllHref="/shop"
                  products={brandRail}
                  storeNameById={storeNameById}
                />
              </div>
            )}
          </div>
        </section>
      )}

      {/* 9. WHY ZARWINTO (Full-bleed dark lifestyle manifesto) */}
      <section className="reveal relative overflow-hidden bg-[#0B1020] text-white py-16 sm:py-24">
        <img
          src={resolveImg(LIFESTYLE_MEDIA.brownDerby, LIFESTYLE_MEDIA.formal)}
          alt="Crafted genuine footwear close-up"
          loading="lazy"
          onError={() => markBroken(LIFESTYLE_MEDIA.brownDerby)}
          className="absolute inset-0 w-full h-full object-cover opacity-25"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#0B1020]/95 via-[#0B1020]/85 to-primary/50" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-14">
            <span className="inline-block rounded-full bg-accent/20 border border-accent/40 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#FED7AA]">
              Why Zarwinto
            </span>
            <h2 className="mt-3 text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight">
              Buying shoes online in India is broken. We&apos;re fixing it.
            </h2>
            <p className="mt-3.5 text-sm sm:text-base text-white/80 leading-relaxed">
              Wrong sizes, fake products, inflated MRPs and painful exchanges — Zarwinto is built only for footwear, so every step solves a real problem.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {[
              {
                Icon: Target,
                title: 'Right Size, First Time',
                copy: 'UK size guide, brand-wise fit notes and WhatsApp size help before you order.',
                badge: 'bg-primary/30 text-[#C7D2FE]',
              },
              {
                Icon: ShieldCheck,
                title: 'Genuine, Verified',
                copy: 'Every pair sold by a verified partner store. No copies, no lookalikes.',
                badge: 'bg-emerald-500/25 text-emerald-200',
              },
              {
                Icon: Tag,
                title: 'Honest Prices',
                copy: 'Real MRP and real discounts from local partner stores — no fake 80% off theatre.',
                badge: 'bg-orange-500/25 text-orange-200',
              },
              {
                Icon: RefreshCw,
                title: 'Easy Exchange',
                copy: `${RETURN_WINDOW_DAYS}-day size exchange or refund with free pickup. COD available.`,
                badge: 'bg-sky-500/25 text-sky-200',
              },
            ].map(({ Icon, title, copy, badge }) => (
              <div
                key={title}
                className="rounded-2xl border border-white/15 bg-white/10 p-5 sm:p-6 backdrop-blur-md hover:bg-white/15 transition-colors"
              >
                <div className={`h-11 w-11 rounded-xl flex items-center justify-center ${badge}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-extrabold text-white">{title}</h3>
                <p className="mt-1.5 text-sm text-white/80 leading-relaxed">{copy}</p>
              </div>
            ))}
          </div>

          <div className="mt-10 flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/shop"
              className="inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-hover text-white px-7 py-3.5 rounded-full font-extrabold text-sm transition-colors shadow-xl shadow-primary/30"
            >
              Shop Footwear
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="#how-it-works"
              className="inline-flex items-center justify-center gap-2 border border-white/35 bg-white/10 backdrop-blur-sm text-white hover:bg-white/20 px-7 py-3.5 rounded-full font-bold text-sm transition-colors"
            >
              How It Works ↓
            </a>
          </div>
        </div>
      </section>

      {/* 10. MEN / WOMEN CINEMATIC COLLECTION BANNERS */}
      <section className="reveal bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
            {[
              {
                eyebrow: "MEN'S COLLECTION",
                label: 'Built for everyday miles',
                sub: `Sneakers, sports, formals & more${menBannerStats.from ? ` — from ₹${menBannerStats.from.toLocaleString('en-IN')}` : ''}`,
                cta: 'Shop Men',
                href: '/shop?gender=male',
                image: LIFESTYLE_MEDIA.bannerMen,
              },
              {
                eyebrow: "WOMEN'S COLLECTION",
                label: 'Comfort that moves with you',
                sub: `Walking shoes, sneakers, sandals & more${womenBannerStats.from ? ` — from ₹${womenBannerStats.from.toLocaleString('en-IN')}` : ''}`,
                cta: 'Shop Women',
                href: '/shop?gender=female',
                image: LIFESTYLE_MEDIA.bannerWomen,
              },
            ].map((banner) => (
              <Link
                key={banner.eyebrow}
                href={banner.href}
                className="group relative overflow-hidden rounded-3xl min-h-[340px] sm:min-h-[420px] flex items-end bg-[#0B1020] shadow-lg"
              >
                <img
                  src={banner.image}
                  alt={banner.eyebrow}
                  loading="lazy"
                  className="absolute inset-0 w-full h-full object-cover object-[center_65%] transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B1020]/90 via-[#0B1020]/30 to-transparent" />
                <div className="relative p-6 sm:p-10 text-white max-w-md">
                  <span className="inline-block rounded-full bg-white/20 backdrop-blur-md px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.18em]">
                    {banner.eyebrow}
                  </span>
                  <h2 className="mt-3 text-3xl sm:text-4xl font-black tracking-tight leading-tight">
                    {banner.label}
                  </h2>
                  <p className="mt-2 text-sm sm:text-base text-white/85">{banner.sub}</p>
                  <span className="mt-6 inline-flex items-center gap-2 bg-white text-brand-ink hover:bg-brand-bg-soft px-6 py-3.5 rounded-full font-extrabold text-sm transition-colors">
                    {banner.cta}
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* NEW: MID-PAGE FULL-BLEED LIFESTYLE CAMPAIGN BANNER */}
      <section className="reveal relative overflow-hidden bg-[#0B1020] py-16 sm:py-24 text-white">
        <img
          src={resolveImg(LIFESTYLE_MEDIA.sportTrack, LIFESTYLE_MEDIA.running)}
          alt="Athletic sneakers built for honest everyday prices"
          loading="lazy"
          onError={() => markBroken(LIFESTYLE_MEDIA.sportTrack)}
          className="absolute inset-0 w-full h-full object-cover opacity-50"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B1020]/95 via-[#0B1020]/65 to-transparent" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl">
            <span className="inline-block rounded-full bg-accent px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.18em] text-white">
              Honest Everyday Value
            </span>
            <h2 className="mt-4 text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-[1.06]">
              Great footwear doesn&apos;t need fake luxury tags.
            </h2>
            <p className="mt-3 text-sm sm:text-base text-white/85 leading-relaxed">
              Shop daily sneakers, running pairs, and weekend sandals under ₹999 — genuine brands, transparent MRP, COD ready.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/shop?maxPrice=999"
                className="inline-flex items-center gap-2 rounded-full bg-white text-brand-ink hover:bg-brand-bg-soft px-7 py-3.5 text-sm font-extrabold transition-colors"
              >
                Shop Under ₹999
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/shop?sort=newest"
                className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/10 backdrop-blur-sm text-white hover:bg-white/20 px-6 py-3.5 text-sm font-bold transition-colors"
              >
                See New Arrivals
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 11. UNDER ₹999 RAIL + NEW ARRIVALS RAIL */}
      {(under999Products.length >= 4 || newArrivalProducts.length >= 4) && (
        <section className="reveal bg-gradient-to-b from-[#F5F7FF] to-white py-12 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12 sm:space-y-16">
            {under999Products.length >= 4 && (
              <ProductRail
                eyebrow="Value picks"
                title="Best Under ₹999"
                viewAllHref="/shop?maxPrice=999"
                products={under999Products}
                storeNameById={storeNameById}
              />
            )}
            {newArrivalProducts.length >= 4 && (
              <ProductRail
                eyebrow="Just landed"
                title="New Arrivals"
                viewAllHref="/shop?sort=newest"
                products={newArrivalProducts}
                storeNameById={storeNameById}
              />
            )}
          </div>
        </section>
      )}

      {/* 12. HOW ZARWINTO WORKS + PARTNER STORES */}
      <section
        id="how-it-works"
        className="reveal bg-gradient-to-br from-[#EEF2FF] via-white to-[#FFF7ED] py-12 sm:py-16 border-y border-border"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8 sm:mb-10">
            <h2 className="mt-1 text-2xl sm:text-3xl font-black text-brand-ink tracking-tight">
              Three steps to your right pair
            </h2>
          </div>

          <ol className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
            {[
              {
                n: '1',
                Icon: Sparkles,
                title: 'Choose your pair',
                copy: 'Browse trusted brands by need, price, size or category.',
                tone: 'bg-primary text-white',
              },
              {
                n: '2',
                Icon: Package,
                title: 'Partner store ships it',
                copy: 'Your order is packed by a verified local partner store.',
                tone: 'bg-accent text-white',
              },
              {
                n: '3',
                Icon: CheckCircle2,
                title: 'Try, exchange easily',
                copy: `COD available. Wrong size? ${RETURN_WINDOW_DAYS}-day exchange or refund with free pickup.`,
                tone: 'bg-success text-white',
              },
            ].map((step) => (
              <li
                key={step.n}
                className="relative rounded-2xl border border-border bg-white p-6 shadow-sm hover:shadow-lg transition-shadow"
              >
                <div className="flex items-center justify-between mb-4">
                  <span className={`flex h-10 w-10 items-center justify-center rounded-full font-black text-sm ${step.tone}`}>
                    {step.n}
                  </span>
                  <step.Icon className="h-5 w-5 text-brand-muted" />
                </div>
                <h3 className="text-base font-extrabold text-brand-ink">{step.title}</h3>
                <p className="mt-1.5 text-sm text-brand-slate leading-relaxed">{step.copy}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 13. RIGHT-SIZE HELP (Photographic lifestyle backdrop + chart) */}
      <section className="reveal bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl bg-[#0B1020] p-6 sm:p-10 lg:p-12 text-white">
            <img
              src={resolveImg(LIFESTYLE_MEDIA.whiteTrainer, LIFESTYLE_MEDIA.bannerWomen)}
              alt="Get the right UK shoe size"
              loading="lazy"
              onError={() => markBroken(LIFESTYLE_MEDIA.whiteTrainer)}
              className="absolute inset-0 w-full h-full object-cover opacity-35"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0B1020]/95 via-[#0B1020]/80 to-primary/55" />

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-6">
                <span className="inline-block rounded-full bg-white/15 backdrop-blur-sm px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.2em]">
                  Right-size help
                </span>
                <h2 className="mt-3 text-3xl sm:text-4xl font-black tracking-tight">
                  Not sure of your size?
                </h2>
                <p className="mt-3 text-sm sm:text-base text-white/85 leading-relaxed">
                  Measure your foot in 2 minutes, check brand-wise fit, or message us on WhatsApp — we&apos;ll help you pick the right UK size before you order.
                </p>

                <div className="mt-6 flex flex-col sm:flex-row gap-3">
                  <a
                    href="/size-guide"
                    className="inline-flex items-center justify-center gap-2 bg-white text-brand-ink hover:bg-brand-bg-soft px-6 py-3.5 rounded-full font-extrabold text-sm transition-colors"
                  >
                    <Ruler className="h-4 w-4" />
                    Open Size Guide
                  </a>
                  <a
                    href="https://wa.me/918130895802?text=Hi%20Zarwinto%2C%20I%20need%20help%20picking%20my%20UK%20size."
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 bg-whatsapp hover:bg-[#1eb455] text-white px-6 py-3.5 rounded-full font-bold text-sm transition-colors"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Ask on WhatsApp
                  </a>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="rounded-2xl border border-white/20 bg-white/95 backdrop-blur-md p-5 sm:p-6 text-brand-ink shadow-2xl">
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-primary">
                      Quick UK / US / EU / cm Chart
                    </h3>
                    <span className="inline-flex items-center gap-1 rounded-full bg-orange-50 text-accent px-2.5 py-1 text-[11px] font-bold">
                      <Ruler className="h-3 w-3" /> India / UK Fit
                    </span>
                  </div>
                  <div className="mb-4 flex items-end justify-between rounded-lg bg-brand-bg-soft px-3 py-2 border border-border/70">
                    {Array.from({ length: 13 }).map((_, idx) => (
                      <span
                        key={idx}
                        className={`w-[2px] rounded-full ${
                          idx % 4 === 0 ? 'h-4 bg-primary' : idx % 2 === 0 ? 'h-3 bg-primary/50' : 'h-2 bg-brand-muted/50'
                        }`}
                      />
                    ))}
                  </div>
                  <table className="w-full text-xs sm:text-sm">
                    <thead>
                      <tr className="text-left text-[11px] uppercase tracking-wider text-brand-muted border-b border-border">
                        <th className="py-2 font-bold">UK</th>
                        <th className="py-2 font-bold">US</th>
                        <th className="py-2 font-bold">EU</th>
                        <th className="py-2 font-bold">Foot (cm)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {SIZE_CONVERSION_TABLE.slice(5, 12).map((row) => (
                        <tr key={row.uk} className="border-b border-border/60 last:border-0">
                          <td className="py-2 font-extrabold text-brand-ink">{row.uk}</td>
                          <td className="py-2 text-brand-slate">{row.us}</td>
                          <td className="py-2 text-brand-slate">{row.eu}</td>
                          <td className="py-2 text-brand-slate">{row.cm} cm</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* NEW: LIFESTYLE STYLE WALL (Instagram-inspired editorial mosaic) */}
      <section className="reveal bg-gradient-to-b from-[#F5F7FF] to-white py-12 sm:py-16 border-t border-border">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6 sm:mb-8">
            <div>
              <h2 className="mt-1 text-2xl sm:text-3xl font-black text-brand-ink tracking-tight">
                Real looks for every step
              </h2>
            </div>
            <a
              href="https://www.instagram.com/zarwinto"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:text-primary-hover shrink-0"
            >
              Follow @zarwinto
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-3">
            {STYLE_GALLERY.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="group relative overflow-hidden rounded-2xl aspect-[3/4] bg-[#0B1020] shadow-sm hover:shadow-xl transition-all"
              >
                <img
                  src={resolveImg(item.image, item.fallback)}
                  alt={item.label}
                  loading="lazy"
                  onError={() => markBroken(item.image)}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B1020]/80 via-transparent to-transparent" />
                <span className="absolute bottom-3 left-3 right-3 text-xs font-extrabold text-white flex items-center justify-between">
                  {item.label}
                  <ArrowRight className="h-3.5 w-3.5 opacity-80 group-hover:translate-x-0.5 transition-transform" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 14. CUSTOMER REVIEWS (Verified Only) */}
      {verifiedTestimonials.length > 0 && (
        <section className="reveal bg-gradient-to-b from-white to-[#FFF7ED] py-12 sm:py-16 border-t border-border">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-10 space-y-1.5">
              <h2 className="text-2xl sm:text-3xl font-black text-brand-ink tracking-tight">
                What India is saying
              </h2>
            </div>

            <div className="md:hidden relative">
              <div className="overflow-hidden">
                <div
                  className="flex transition-transform duration-500 ease-in-out"
                  style={{ transform: `translateX(-${currentReview * 100}%)` }}
                >
                  {verifiedTestimonials.map((t) => (
                    <div key={t.id} className="w-full flex-shrink-0 px-1">
                      <div className="rounded-2xl border border-border bg-white p-6 space-y-3 shadow-sm">
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="text-sm font-extrabold text-brand-ink">{t.name}</h4>
                            <span className="text-[11px] font-semibold text-success">Verified Buyer</span>
                          </div>
                          <div className="flex gap-0.5 text-accent">
                            {Array.from({ length: t.rating }).map((_, i) => (
                              <Star key={i} className="h-3.5 w-3.5 fill-accent" />
                            ))}
                          </div>
                        </div>
                        <p className="text-sm text-brand-slate leading-relaxed">&ldquo;{t.review}&rdquo;</p>
                        {t.product && <p className="text-xs text-primary font-bold">{t.product}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              {verifiedTestimonials.length > 1 && (
                <div className="flex justify-center gap-2 mt-5">
                  {verifiedTestimonials.map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setCurrentReview(i)}
                      className={`h-2 rounded-full transition-all ${i === currentReview ? 'w-6 bg-primary' : 'w-2 bg-border'}`}
                      aria-label={`Go to review ${i + 1}`}
                    />
                  ))}
                </div>
              )}
            </div>

            <div className="hidden md:grid grid-cols-3 gap-6">
              {verifiedTestimonials.slice(0, 6).map((t) => (
                <div key={t.id} className="rounded-2xl border border-border bg-white p-6 space-y-3 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-extrabold text-brand-ink">{t.name}</h4>
                      <span className="text-[11px] font-semibold text-success">Verified Buyer</span>
                    </div>
                    <div className="flex gap-0.5 text-accent">
                      {Array.from({ length: t.rating }).map((_, i) => (
                        <Star key={i} className="h-3.5 w-3.5 fill-accent" />
                      ))}
                    </div>
                  </div>
                  <p className="text-sm text-brand-slate leading-relaxed">&ldquo;{t.review}&rdquo;</p>
                  {t.product && <p className="text-xs text-primary font-bold">{t.product}</p>}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 15. GUIDES & STORIES (Editorial overlay cards) */}
      {blogPosts.length > 0 && (
        <section className="reveal bg-white py-12 sm:py-16 border-t border-border">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6 sm:mb-8">
              <div>
                <h2 className="mt-1 text-2xl sm:text-3xl font-black text-brand-ink tracking-tight">
                  Guides to buy better footwear
                </h2>
              </div>
              <Link
                href="/blog"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:text-primary-hover shrink-0"
              >
                View All Guides
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {blogPosts.slice(0, 3).map((post) => (
                <Link
                  key={post.id}
                  href={`/blog/${post.slug}`}
                  className="group relative overflow-hidden rounded-2xl bg-[#0B1020] aspect-[16/10] shadow-md hover:shadow-2xl hover:-translate-y-1 transition-all duration-300"
                >
                  {post.featured_image && (
                    <img
                      src={post.featured_image}
                      alt={post.title}
                      loading="lazy"
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B1020]/90 via-[#0B1020]/40 to-transparent" />
                  <div className="relative h-full p-5 flex flex-col justify-end text-white">
                    <span className="inline-block w-fit rounded-full bg-white/20 backdrop-blur-md px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider">
                      {post.category}
                    </span>
                    <h3 className="mt-2 text-base sm:text-lg font-black leading-snug line-clamp-2">
                      {post.title}
                    </h3>
                    <p className="text-xs text-white/80 mt-1.5">
                      {post.read_time} ·{' '}
                      {new Date(post.published_at).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 16. SELL ON ZARWINTO (Full-bleed retail banner) */}
      <section className="reveal bg-white py-10 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl bg-[#0B1020] px-6 py-14 sm:p-16 text-center shadow-2xl">
            <img
              src={resolveImg(LIFESTYLE_MEDIA.sneakerWall, LIFESTYLE_MEDIA.running)}
              alt="Partner footwear store display"
              loading="lazy"
              onError={() => markBroken(LIFESTYLE_MEDIA.sneakerWall)}
              className="absolute inset-0 w-full h-full object-cover opacity-35"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-primary/85 via-[#0B1020]/75 to-accent/70" />
            <div className="relative max-w-2xl mx-auto">
              <span className="inline-block rounded-full bg-white/15 backdrop-blur-sm px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.2em] text-white mb-3">
                For Footwear Retailers
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
                Own a footwear store?
              </h2>
              <p className="mt-3 text-sm sm:text-base text-white/90 leading-relaxed">
                Join Zarwinto&apos;s partner stores. List your catalogue, reach customers across India, and grow with a platform built only for footwear.
              </p>
              {stores.length > 0 && (
                <p className="mt-3 text-xs font-bold text-white/90">
                  {stores.length} verified partner {stores.length === 1 ? 'store' : 'stores'} already live on Zarwinto
                </p>
              )}
              <div className="mt-7 flex flex-col sm:flex-row gap-3 justify-center">
                <Link
                  href="/open-store"
                  className="inline-flex items-center justify-center gap-2 bg-white text-primary hover:bg-brand-bg-soft px-7 py-3.5 rounded-full font-extrabold text-sm transition-colors shadow-md"
                >
                  Open Your Store
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href="mailto:zarwinto12@gmail.com"
                  className="inline-flex items-center justify-center gap-2 border border-white/40 text-white hover:bg-white/15 px-7 py-3.5 rounded-full font-bold text-sm transition-colors"
                >
                  Talk to Us
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 18. FAQ + SEO CONTENT BLOCK */}
      <section className="reveal bg-gradient-to-b from-white to-[#EEF2FF]/60 py-12 sm:py-16 border-t border-border">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            <div className="lg:col-span-2">
              <h2 className="mt-1 text-2xl sm:text-3xl font-black text-brand-ink tracking-tight">
                Frequently asked questions
              </h2>
              <div className="mt-5 divide-y divide-border rounded-2xl border border-border bg-white overflow-hidden">
                {[
                  {
                    q: 'Is Cash on Delivery available?',
                    a: 'Yes. COD is available at checkout alongside UPI, credit/debit cards and netbanking.',
                  },
                  {
                    q: 'How does size exchange work?',
                    a: `Wrong size? You have ${RETURN_WINDOW_DAYS} days from delivery to request a size exchange or full refund, including sale items, with free return pickup.`,
                  },
                  {
                    q: 'Are products genuine?',
                    a: 'Yes. Every pair on Zarwinto is sold by a verified partner store and sourced from genuine brands — no copies or lookalikes.',
                  },
                  {
                    q: 'What are delivery times and shipping charges?',
                    a: `Standard delivery takes ${DELIVERY_TIME_PROMISE}. Shipping is free on orders of ₹${FREE_SHIPPING_THRESHOLD} and above; below that, a flat ₹${SHIPPING_FEE_BELOW_THRESHOLD} fee applies.`,
                  },
                  {
                    q: 'How do partner stores work?',
                    a: 'Verified local footwear partner stores list their real stock on Zarwinto and ship orders directly to you with Zarwinto quality and return support.',
                  },
                  {
                    q: 'How do I find my right size?',
                    a: 'Check our Size Guide for UK/US/EU/cm conversion, or message us on WhatsApp before ordering and we will help you pick the right UK size.',
                  },
                ].map((item) => (
                  <details key={item.q} className="group">
                    <summary className="flex cursor-pointer items-center justify-between gap-4 px-5 py-4 text-sm sm:text-[15px] font-bold text-brand-ink list-none hover:bg-brand-bg-soft/60 transition-colors">
                      {item.q}
                      <span className="text-primary text-lg leading-none transition-transform group-open:rotate-45 shrink-0">
                        +
                      </span>
                    </summary>
                    <p className="px-5 pb-4 text-sm text-brand-slate leading-relaxed">
                      {item.a}
                    </p>
                  </details>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-primary/15 bg-brand-bg-soft p-6">
              <h3 className="text-base font-black text-brand-ink">
                Buy Shoes Online in India with Zarwinto
              </h3>
              <p className="mt-2.5 text-sm text-brand-slate leading-relaxed">
                Zarwinto is India&apos;s footwear-only marketplace built around genuine brands, honest prices, and getting your size right the first time. Explore{' '}
                <Link href="/shop?gender=male" className="font-bold text-primary hover:underline">
                  men&apos;s sneakers
                </Link>
                ,{' '}
                <Link href="/shop?gender=female" className="font-bold text-primary hover:underline">
                  women&apos;s walking shoes
                </Link>
                , office formals, boots, and everyday sandals from trusted brands including{' '}
                <Link href="/shop?brand=campus" className="font-bold text-primary hover:underline">
                  Campus
                </Link>
                ,{' '}
                <Link href="/shop?brand=asian" className="font-bold text-primary hover:underline">
                  Asian
                </Link>
                ,{' '}
                <Link href="/shop?brand=red-tape" className="font-bold text-primary hover:underline">
                  Red Tape
                </Link>
                , and{' '}
                <Link href="/shop?brand=bata" className="font-bold text-primary hover:underline">
                  Bata
                </Link>
                . Shop budget-friendly{' '}
                <Link href="/shop?maxPrice=999" className="font-bold text-primary hover:underline">
                  shoes under ₹999
                </Link>
                , compare real MRP and discounts, pay via Cash on Delivery, UPI or card, and enjoy free shipping over ₹{FREE_SHIPPING_THRESHOLD}. Need help with fit? Visit our{' '}
                <Link href="/size-guide" className="font-bold text-primary hover:underline">
                  UK size guide
                </Link>{' '}
                before you order.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
