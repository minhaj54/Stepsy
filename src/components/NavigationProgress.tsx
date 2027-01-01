'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';

const MINIMUM_VISIBLE_MS = 250;
const NAVIGATION_TIMEOUT_MS = 10000;

export default function NavigationProgress() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const routeKey = `${pathname}?${searchParams.toString()}`;
  const [isLoading, setIsLoading] = useState(false);
  const previousRoute = useRef(routeKey);
  const navigationStartedAt = useRef(0);
  const pendingLinkNavigation = useRef(false);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const startLoading = useCallback(() => {
    if (hideTimer.current) clearTimeout(hideTimer.current);
    navigationStartedAt.current = Date.now();
    setIsLoading(true);
    hideTimer.current = setTimeout(() => {
      setIsLoading(false);
      pendingLinkNavigation.current = false;
      hideTimer.current = null;
    }, NAVIGATION_TIMEOUT_MS);
  }, []);

  const finishLoading = useCallback(() => {
    if (hideTimer.current) clearTimeout(hideTimer.current);
    const elapsed = Date.now() - navigationStartedAt.current;
    hideTimer.current = setTimeout(() => {
      setIsLoading(false);
      pendingLinkNavigation.current = false;
      hideTimer.current = null;
    }, Math.max(0, MINIMUM_VISIBLE_MS - elapsed));
  }, []);

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey ||
        !(event.target instanceof Element)
      ) {
        return;
      }

      const link = event.target.closest<HTMLAnchorElement>('a[href]');
      if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;

      const destination = new URL(link.href, window.location.href);
      if (
        destination.origin !== window.location.origin ||
        (destination.pathname === window.location.pathname && destination.search === window.location.search)
      ) {
        return;
      }

      pendingLinkNavigation.current = true;
      startLoading();
    };

    const handlePopState = () => {
      pendingLinkNavigation.current = true;
      startLoading();
    };

    document.addEventListener('click', handleClick, true);
    window.addEventListener('popstate', handlePopState);

    return () => {
      document.removeEventListener('click', handleClick, true);
      window.removeEventListener('popstate', handlePopState);
      if (hideTimer.current) clearTimeout(hideTimer.current);
    };
  }, [startLoading]);

  useEffect(() => {
    if (previousRoute.current === routeKey) return;
    previousRoute.current = routeKey;

    if (!pendingLinkNavigation.current) startLoading();
    finishLoading();
  }, [finishLoading, routeKey, startLoading]);

  if (!isLoading) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading page"
      className="pointer-events-none fixed inset-0 z-[9999] flex items-center justify-center bg-black/10"
    >
      <div className="flex h-16 w-16 items-center justify-center rounded-full border border-border bg-background/95 shadow-xl backdrop-blur-sm">
        <span className="h-9 w-9 rounded-full border-[3px] border-primary/20 border-t-primary motion-safe:animate-spin motion-reduce:animate-none" />
        <span className="sr-only">Loading page</span>
      </div>
    </div>
  );
}
