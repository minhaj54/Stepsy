'use client';

import { useEffect, useState } from 'react';

const MESSAGES = [
  'Free shipping over ₹999',
  'Cash on Delivery available',
  '7-day easy size exchange',
];

export default function AnnouncementBar() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => {
      setIndex((i) => (i + 1) % MESSAGES.length);
    }, 4000);
    return () => clearInterval(id);
  }, [paused]);

  return (
    <div
      className="bg-primary text-primary-foreground text-xs sm:text-sm h-9 flex items-center justify-center px-3"
      onTouchStart={() => setPaused(true)}
      onTouchEnd={() => setPaused(false)}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <span className="hidden md:inline font-medium tracking-wide">
        {MESSAGES.join('  ·  ')}
      </span>
      <span className="md:hidden font-medium tracking-wide text-center">
        {MESSAGES[index]}
      </span>
    </div>
  );
}
