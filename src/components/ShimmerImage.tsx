'use client';

import React, { useState, useEffect, useRef } from 'react';

interface ShimmerImageProps {
  src: string;
  alt: string;
  className?: string;
  shimmerClassName?: string;
  onClick?: (e: React.MouseEvent<HTMLImageElement>) => void;
  objectFit?: 'cover' | 'contain' | 'fill' | 'none' | 'scale-down';
}

export default function ShimmerImage({ src, alt, className = '', shimmerClassName = '', onClick, objectFit = 'cover' }: ShimmerImageProps) {
  const [loaded, setLoaded] = useState(false);
  const [errored, setErrored] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    setLoaded(false);
    setErrored(false);
  }, [src]);

  useEffect(() => {
    const img = imgRef.current;
    if (!img) return;

    if (img.complete) {
      setLoaded(true);
      return;
    }

    const timer = setTimeout(() => {
      setLoaded(true);
    }, 3000);

    return () => clearTimeout(timer);
  }, [src]);

  const initials = alt
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className={`relative overflow-hidden ${className}`}>
      {!loaded && !errored && (
        <div
          className={`absolute inset-0 ${shimmerClassName}`}
          style={{
            background: 'linear-gradient(90deg, #e4e4e7 0%, #f4f4f5 50%, #e4e4e7 100%)',
            backgroundSize: '200% 100%',
            animation: 'shimmer 1.5s infinite',
          }}
        />
      )}
      {errored ? (
        <div className="absolute inset-0 flex items-center justify-center bg-primary/10 text-primary font-bold text-lg">
          {initials || '?'}
        </div>
      ) : (
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          loading="lazy"
          onLoad={() => setLoaded(true)}
          onError={() => setErrored(true)}
          onClick={onClick}
          className={`w-full h-full object-${objectFit} transition-opacity duration-500 ${loaded ? 'opacity-100' : 'opacity-0'}`}
        />
      )}
      <style jsx global>{`
        @keyframes shimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
      `}</style>
    </div>
  );
}
