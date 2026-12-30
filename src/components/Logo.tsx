import Image from 'next/image';
import Link from 'next/link';

export default function Logo({ className = '', width = 150, height = 50 }: { className?: string; width?: number; height?: number }) {
  return (
    <Link href="/" className="flex items-center gap-2 group">
      <Image
        src="/logo.png"
        alt="Zarwinto"
        width={width}
        height={height}
        priority
        className={`h-auto max-w-full transition-opacity group-hover:opacity-90 duration-300 ${className}`}
      />
    </Link>
  );
}
