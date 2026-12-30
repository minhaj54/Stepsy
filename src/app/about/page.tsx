import React from 'react';
import Link from 'next/link';
import { Store, Footprints, ShieldCheck, MapPin, MessageCircle, ArrowRight } from 'lucide-react';
import { BreadcrumbSchema } from '../../components/JsonLd';

export const metadata = {
  title: 'About Us | Zarwinto Footwear Marketplace',
  description: 'Learn about Zarwinto — an India-first footwear marketplace incubated at Sharda Launchpad, connecting trusted sellers with customers across India.',
  openGraph: {
    title: 'About Us | Zarwinto Footwear Marketplace',
    description: 'Learn about Zarwinto — an India-first footwear marketplace incubated at Sharda Launchpad.',
    url: 'https://www.zarwinto.com/about',
    siteName: 'Zarwinto',
    type: 'website',
  },
  alternates: {
    canonical: 'https://www.zarwinto.com/about',
  },
};

export default function AboutPage() {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <div className="relative py-12 sm:py-20 overflow-hidden border-b border-border">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/10 via-transparent to-transparent" />
        <div className="relative px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-semibold mb-6">
            <Footprints className="h-4 w-4" />
            About Zarwinto
          </div>
          <h1 className="text-4xl sm:text-5xl font-black text-foreground tracking-tight mb-6">
            India's Footwear Marketplace for <span className="text-primary">Trusted Brands</span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Zarwinto is a footwear-only marketplace connecting independent sellers and brands
            with customers across India. We focus on authentic branded footwear at honest prices.
          </p>
        </div>
      </div>

      <div className="px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-12 max-w-5xl mx-auto space-y-8 sm:space-y-12 lg:space-y-16">
        {/* What we are */}
        <section>
          <h2 className="text-xl sm:text-2xl font-bold text-foreground tracking-tight mb-4 sm:mb-6">
            What Zarwinto Is
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed max-w-3xl">
            Zarwinto is a multi-vendor marketplace for footwear. Sellers list their products on our
            platform; we handle discovery, checkout, and customer support. We are footwear-only by
            design — every product on the site is a shoe, sneaker, boot, sandal, or slipper.
          </p>
        </section>

        {/* Why footwear-only */}
        <section>
          <h2 className="text-xl sm:text-2xl font-bold text-foreground tracking-tight mb-4 sm:mb-6">
            Why Footwear-Only
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed max-w-3xl">
            Footwear sizing, fit, and authenticity are hard problems. By focusing on one category we
            can build better size guides, clearer delivery promises, and more honest product pages.
            No unrelated categories, no clutter.
          </p>
        </section>

        {/* How sellers are verified */}
        <section>
          <h2 className="text-xl sm:text-2xl font-bold text-foreground tracking-tight mb-4 sm:mb-6">
            How Sellers Are Verified
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-3xl">
            <div className="flex items-start gap-3 rounded-2xl border border-border bg-card p-5">
              <ShieldCheck className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
              <p className="text-sm text-muted-foreground">Every seller provides store details before listing products.</p>
            </div>
            <div className="flex items-start gap-3 rounded-2xl border border-border bg-card p-5">
              <ShieldCheck className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
              <p className="text-sm text-muted-foreground">Product listings include seller name and store link on every product page.</p>
            </div>
            <div className="flex items-start gap-3 rounded-2xl border border-border bg-card p-5">
              <ShieldCheck className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
              <p className="text-sm text-muted-foreground">GST invoice and pre-dispatch checks are provided where the seller confirms them.</p>
            </div>
            <div className="flex items-start gap-3 rounded-2xl border border-border bg-card p-5">
              <ShieldCheck className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
              <p className="text-sm text-muted-foreground">Returns and exchanges are handled per our published 7-day policy.</p>
            </div>
          </div>
        </section>

        {/* Sharda Launchpad */}
        <section>
          <h2 className="text-xl sm:text-2xl font-bold text-foreground tracking-tight mb-4 sm:mb-6">
            Incubated at Sharda Launchpad
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed max-w-3xl">
            Zarwinto is incubated at Sharda Launchpad, Sharda University, Greater Noida. We are
            building an India-first footwear marketplace with support from the Sharda ecosystem.
          </p>
          <p className="text-xs text-muted-foreground mt-3 flex items-center gap-2">
            <MapPin className="h-4 w-4 text-primary flex-shrink-0" />
            Block - 2 Sharda Launchpad - Sharda University, Greater Noida - UP, India
          </p>
        </section>

        {/* Founder / team */}
        <section className="rounded-2xl sm:rounded-3xl border border-border bg-gradient-to-r from-primary/10 via-background to-primary/10 p-6 sm:p-8">
          <h2 className="text-xl sm:text-2xl font-bold text-foreground tracking-tight mb-4 text-center">
            The Team
          </h2>
          <p className="text-sm text-muted-foreground max-w-2xl mx-auto text-center">
            Founded by a small team passionate about footwear and honest pricing.
            Founder names and photos will be added once confirmed.
          </p>
        </section>

        {/* Contact CTA */}
        <section className="rounded-2xl sm:rounded-3xl border border-border bg-gradient-to-r from-primary/10 via-background to-primary/10 p-6 sm:p-8 text-center">
          <h2 className="text-xl sm:text-2xl font-bold text-foreground tracking-tight mb-2">Get in Touch</h2>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-md mx-auto mb-4 sm:mb-6">
            Have questions about Zarwinto? Reach out and we'll get back to you.
          </p>
          <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 justify-center">
            <a
              href="https://wa.me/918130895802"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white px-5 py-2.5 sm:px-6 sm:py-3 rounded-xl font-bold text-xs sm:text-sm transition-all active:scale-95"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp Support
            </a>
            <Link
              href="/shop"
              className="inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-hover text-white px-5 py-2.5 sm:px-6 sm:py-3 rounded-xl font-bold text-xs sm:text-sm transition-all active:scale-95"
            >
              Shop Now
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}