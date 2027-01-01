'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { Product } from '../types';

interface FashionBannerProps {
  heroProduct?: Product;
  startingPrice?: number;
}

const SLIDE_DURATION_MS = 6000;

const IMG = {
  bannerMen: '/images/home/banner-men.jpg',
  bannerWomen: '/images/home/banner-women.jpg',
  running: '/images/home/need-running.jpg',
  formal: '/images/home/need-formal.jpg',
  sandals: '/images/home/need-sandals.jpg',
  monsoon: '/images/home/need-monsoon.jpg',
  sneakerWall: 'https://images.unsplash.com/photo-1556906781-9a412961c28c?auto=format&fit=crop&q=85&w=1800',
  streetSneakers: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&q=85&w=1400',
  casualCanvas: 'https://images.unsplash.com/photo-1607522370275-f14206abe5d3?auto=format&fit=crop&q=85&w=1200',
  bootsDark: 'https://images.unsplash.com/photo-1608256246200-53e635b5b65f?auto=format&fit=crop&q=85&w=1200',
  classicFormal: 'https://images.unsplash.com/photo-1614252329309-de466b039401?auto=format&fit=crop&q=85&w=1200',
};

export default function FashionBanner({ heroProduct }: FashionBannerProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [failedSrcs, setFailedSrcs] = useState<Record<string, boolean>>({});
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const fallbackSingle = heroProduct?.images?.[0] || IMG.running;

  const slides = [
    {
      id: 'youth',
      shortLabel: '18–35 Style',
      eyebrow: 'For Young India · Ages 18–35',
      heading: (
        <>
          Made for the way{' '}
          <span className="text-[#A5B4FC]">you move.</span>
        </>
      ),
      copy: 'Street, campus, work & weekends — footwear designed for your everyday pace.',
      primaryCta: { label: 'Shop Men', href: '/shop?gender=male' },
      secondaryCta: { label: 'Shop Women', href: '/shop?gender=female' },
      thumb: IMG.bannerMen,
      thumbFallback: fallbackSingle,
    },
    {
      id: 'fashion',
      shortLabel: 'Lifestyle',
      eyebrow: 'Lifestyle Fashion Brand',
      heading: (
        <>
          More than shoes.{' '}
          <span className="text-[#FDBA74]">It’s your style.</span>
        </>
      ),
      copy: 'Clean silhouettes and fresh drops that anchor every outfit you wear.',
      primaryCta: { label: 'Explore Styles', href: '/shop' },
      secondaryCta: null,
      thumb: IMG.bannerWomen,
      thumbFallback: IMG.bannerMen,
    },
    {
      id: 'variety',
      shortLabel: 'Varieties',
      eyebrow: 'Every Variety in Footwear',
      heading: (
        <>
          Sneakers. Formals.{' '}
          <span className="text-[#67E8F9]">Boots. Sandals.</span>
        </>
      ),
      copy: 'Every pair you reach for — curated in one clean destination.',
      primaryCta: { label: 'Browse Categories', href: '/shop' },
      secondaryCta: null,
      thumb: IMG.running,
      thumbFallback: IMG.bannerMen,
    },
    {
      id: 'marketplace',
      shortLabel: '100% Footwear',
      eyebrow: 'One Category · Zero Noise',
      heading: (
        <>
          India’s first{' '}
          <span className="text-[#A5B4FC]">footwear-focused</span> marketplace.
        </>
      ),
      copy: 'Not clothes. Not gadgets. Built entirely around genuine shoes & honest prices.',
      primaryCta: { label: 'Shop Brands', href: '/shop' },
      secondaryCta: { label: 'How It Works', href: '#how-it-works' },
      thumb: IMG.sneakerWall,
      thumbFallback: IMG.running,
    },
    {
      id: 'occasions',
      shortLabel: 'Every Moment',
      eyebrow: 'Everyday · Occasions · Functions',
      heading: (
        <>
          From daily steps to{' '}
          <span className="text-[#FDBA74]">big days.</span>
        </>
      ),
      copy: 'College mornings, office hours, weddings & festive nights — we’ve got your pair.',
      primaryCta: { label: 'Shop Formals', href: '/shop?category=formal' },
      secondaryCta: { label: 'Shop Everyday', href: '/shop?category=casual' },
      thumb: IMG.formal,
      thumbFallback: IMG.bannerMen,
    },
  ];

  const slideCount = slides.length;

  const goTo = useCallback(
    (index: number) => {
      setActiveIndex(((index % slideCount) + slideCount) % slideCount);
    },
    [slideCount]
  );

  const next = useCallback(() => goTo(activeIndex + 1), [activeIndex, goTo]);
  const prev = useCallback(() => goTo(activeIndex - 1), [activeIndex, goTo]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = () => setPrefersReducedMotion(mq.matches);
    handleChange();
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    if (isPaused || prefersReducedMotion) return;
    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % slideCount);
    }, SLIDE_DURATION_MS);
    return () => window.clearInterval(timer);
  }, [isPaused, prefersReducedMotion, slideCount]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
    setIsPaused(true);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const startX = touchStartX.current;
    const endX = e.changedTouches[0]?.clientX ?? null;
    if (startX !== null && endX !== null) {
      const delta = startX - endX;
      if (Math.abs(delta) > 45) {
        if (delta > 0) next();
        else prev();
      }
    }
    touchStartX.current = null;
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      next();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      prev();
    }
  };

  const markFailed = (key: string) => {
    setFailedSrcs((prev) => (prev[key] ? prev : { ...prev, [key]: true }));
  };

  const resolve = (primary: string, fallback: string) =>
    failedSrcs[primary] ? fallback : primary;

  const renderBackground = (slideId: string, isActive: boolean) => {
    const zoomClass = `transition-transform duration-[6000ms] ease-out ${
      isActive && !prefersReducedMotion ? 'scale-[1.05]' : 'scale-100'
    }`;

    if (slideId === 'youth') {
      return (
        <>
          <img
            src={resolve(IMG.bannerMen, fallbackSingle)}
            alt="Young man wearing white sneakers walking up sunlit steps"
            loading="eager"
            fetchPriority="high"
            onError={() => markFailed(IMG.bannerMen)}
            className={`w-full h-full object-cover object-[center_65%] ${zoomClass}`}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B1020]/85 via-[#0B1020]/40 to-transparent" />
        </>
      );
    }

    if (slideId === 'fashion') {
      return (
        <>
          <img
            src={resolve(IMG.bannerWomen, IMG.bannerMen)}
            alt="Lifestyle fashion sneakers worn in a sunlit courtyard"
            loading="lazy"
            onError={() => markFailed(IMG.bannerWomen)}
            className={`w-full h-full object-cover object-[center_68%] ${zoomClass}`}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B1020]/82 via-[#0B1020]/35 to-transparent" />
        </>
      );
    }

    if (slideId === 'variety') {
      const panels = [
        { src: IMG.streetSneakers, fallback: IMG.bannerMen, label: 'Sneakers' },
        { src: IMG.running, fallback: IMG.bannerMen, label: 'Sports' },
        { src: IMG.formal, fallback: IMG.classicFormal, label: 'Formals' },
        { src: IMG.sandals, fallback: IMG.monsoon, label: 'Sandals' },
      ];
      return (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 h-full w-full gap-[2px] bg-[#0B1020]">
            {panels.map((p) => (
              <div key={p.label} className="relative h-full w-full overflow-hidden">
                <img
                  src={resolve(p.src, p.fallback)}
                  alt={p.label}
                  loading="lazy"
                  onError={() => markFailed(p.src)}
                  className={`w-full h-full object-cover ${zoomClass}`}
                />
                <span className="hidden sm:inline-block absolute top-5 right-4 rounded-full bg-[#0B1020]/55 backdrop-blur-md px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-white/90">
                  {p.label}
                </span>
              </div>
            ))}
          </div>
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B1020]/88 via-[#0B1020]/50 to-[#0B1020]/15" />
        </>
      );
    }

    if (slideId === 'marketplace') {
      return (
        <>
          <img
            src={resolve(IMG.sneakerWall, IMG.running)}
            alt="Curated footwear-only marketplace sneaker display"
            loading="lazy"
            onError={() => markFailed(IMG.sneakerWall)}
            className={`w-full h-full object-cover object-center ${zoomClass}`}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B1020]/88 via-[#0B1020]/55 to-[#0B1020]/20" />
        </>
      );
    }

    // Occasions triptych: Everyday · Occasions · Functions
    const moments = [
      { src: IMG.casualCanvas, fallback: IMG.bannerWomen, label: 'Everyday' },
      { src: IMG.bootsDark, fallback: IMG.bannerMen, label: 'Occasions' },
      { src: IMG.classicFormal, fallback: IMG.formal, label: 'Functions' },
    ];
    return (
      <>
        <div className="grid grid-cols-3 h-full w-full gap-[2px] bg-[#0B1020]">
          {moments.map((m) => (
            <div key={m.label} className="relative h-full w-full overflow-hidden">
              <img
                src={resolve(m.src, m.fallback)}
                alt={m.label}
                loading="lazy"
                onError={() => markFailed(m.src)}
                className={`w-full h-full object-cover ${zoomClass}`}
              />
              <span className="hidden sm:inline-block absolute top-5 right-4 rounded-full bg-[#0B1020]/55 backdrop-blur-md px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-white/90">
                {m.label}
              </span>
            </div>
          ))}
        </div>
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B1020]/88 via-[#0B1020]/45 to-[#0B1020]/15" />
      </>
    );
  };

  const current = slides[activeIndex];

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Zarwinto lifestyle showcase"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative w-full overflow-hidden bg-[#0B1020] min-h-[500px] sm:min-h-[560px] lg:min-h-[600px] flex flex-col justify-between focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
    >
      {/* Full-bleed crossfading slides */}
      {slides.map((slide, idx) => {
        const isActive = idx === activeIndex;
        return (
          <div
            key={slide.id}
            aria-hidden={!isActive}
            className={`absolute inset-0 transition-opacity duration-700 ease-out ${
              isActive ? 'opacity-100 z-0' : 'opacity-0 pointer-events-none z-0'
            }`}
          >
            {renderBackground(slide.id, isActive)}
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B1020]/75 via-transparent to-[#0B1020]/20" />
          </div>
        );
      })}

      {/* Minimal Side Arrows (Desktop) */}
      <button
        type="button"
        onClick={prev}
        aria-label="Previous slide"
        className="hidden md:flex absolute left-4 lg:left-6 top-1/2 -translate-y-1/2 z-20 h-11 w-11 rounded-full bg-white/15 hover:bg-white/30 backdrop-blur-md border border-white/25 text-white items-center justify-center transition-all active:scale-95"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>
      <button
        type="button"
        onClick={next}
        aria-label="Next slide"
        className="hidden md:flex absolute right-4 lg:right-6 top-1/2 -translate-y-1/2 z-20 h-11 w-11 rounded-full bg-white/15 hover:bg-white/30 backdrop-blur-md border border-white/25 text-white items-center justify-center transition-all active:scale-95"
      >
        <ChevronRight className="h-5 w-5" />
      </button>

      {/* Clean Editorial Copy Overlay */}
      <div className="relative z-10 flex-1 flex items-center">
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-16 py-12 sm:py-16">
          <div key={current.id} aria-live="polite" className="max-w-xl animate-fade-in-up">
            {activeIndex === 0 ? (
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.04]">
                {current.heading}
              </h1>
            ) : (
              <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.04]">
                {current.heading}
              </h2>
            )}

            <p className="mt-4 text-base sm:text-lg text-white/85 leading-relaxed max-w-md">
              {current.copy}
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href={current.primaryCta.href}
                className="inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-hover text-white px-7 py-3.5 rounded-full font-extrabold text-sm sm:text-base shadow-xl shadow-primary/30 transition-all hover:-translate-y-0.5 active:scale-95"
              >
                {current.primaryCta.label}
                <ArrowRight className="h-4 w-4" />
              </Link>
              {current.secondaryCta && (
                <Link
                  href={current.secondaryCta.href}
                  className="inline-flex items-center justify-center gap-2 bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/35 text-white px-7 py-3.5 rounded-full font-bold text-sm sm:text-base transition-all hover:-translate-y-0.5 active:scale-95"
                >
                  {current.secondaryCta.label}
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Minimal Bottom Switcher Bar */}
      <div className="relative z-10 bg-gradient-to-t from-[#0B1020]/70 to-transparent">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-16 pb-5 pt-3 flex items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Hero slides"
            className="flex items-center gap-2 sm:gap-3 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden flex-1"
          >
            {slides.map((slide, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`Slide ${idx + 1}: ${slide.shortLabel}`}
                  onClick={() => goTo(idx)}
                  className={`relative shrink-0 flex items-center gap-2 rounded-full pl-1.5 pr-3.5 py-1.5 transition-all overflow-hidden border ${
                    isActive
                      ? 'bg-white/20 backdrop-blur-md border-white/60 text-white'
                      : 'bg-white/5 border-white/15 text-white/70 hover:bg-white/15 hover:text-white'
                  }`}
                >
                  <img
                    src={resolve(slide.thumb, slide.thumbFallback)}
                    alt=""
                    loading="lazy"
                    onError={() => markFailed(slide.thumb)}
                    className="h-6 w-8 rounded-full object-cover shrink-0"
                  />
                  <span className="text-xs font-bold whitespace-nowrap">{slide.shortLabel}</span>
                  {isActive && !isPaused && !prefersReducedMotion && (
                    <span
                      key={`bar-${activeIndex}`}
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-[2.5px] bg-accent origin-left"
                      style={{
                        animation: `heroCleanProgress ${SLIDE_DURATION_MS}ms linear forwards`,
                      }}
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setIsPaused((p) => !p)}
              aria-label={isPaused ? 'Resume slideshow' : 'Pause slideshow'}
              className="h-8 w-8 rounded-full bg-white/15 hover:bg-white/30 backdrop-blur-md border border-white/25 text-white flex items-center justify-center transition-colors"
            >
              {isPaused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
            </button>
            <button
              type="button"
              onClick={prev}
              aria-label="Previous slide"
              className="md:hidden h-8 w-8 rounded-full bg-white/15 hover:bg-white/30 border border-white/25 text-white flex items-center justify-center"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next slide"
              className="md:hidden h-8 w-8 rounded-full bg-white/15 hover:bg-white/30 border border-white/25 text-white flex items-center justify-center"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes heroCleanProgress {
          from {
            transform: scaleX(0);
          }
          to {
            transform: scaleX(1);
          }
        }
      `}</style>
    </section>
  );
}
