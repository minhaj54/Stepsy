'use client';

import Link from 'next/link';
import { ArrowRight, Search } from 'lucide-react';
import Logo from '../components/Logo';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-brand-bg px-4">
      <div className="max-w-lg w-full text-center">
        <div className="flex justify-center mb-6">
          <Link href="/">
            <Logo width={180} height={60} />
          </Link>
        </div>
        <p className="text-sm font-bold uppercase tracking-widest text-primary mb-2">404</p>
        <h1 className="text-2xl sm:text-3xl font-black text-brand-ink tracking-tight mb-2">
          Page not found
        </h1>
        <p className="text-sm text-brand-muted mb-6">
          The page you're looking for doesn't exist or has moved. Let's get you back to your footwear.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/shop"
            className="inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-hover text-white px-6 py-3 rounded-xl font-bold transition-colors"
          >
            Shop Footwear
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/search"
            className="inline-flex items-center justify-center gap-2 border border-primary text-primary hover:bg-primary/10 px-6 py-3 rounded-xl font-bold transition-colors"
          >
            <Search className="h-4 w-4" />
            Search
          </Link>
        </div>
      </div>
    </div>
  );
}
