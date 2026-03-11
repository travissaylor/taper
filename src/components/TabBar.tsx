'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, CalendarDays, TrendingDown, Settings } from 'lucide-react';

export function TabBar() {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname.startsWith(href);
  };

  const linkClass = (href: string) =>
    `flex flex-1 flex-col items-center py-3 transition-colors duration-200 ${
      isActive(href)
        ? 'text-teal-700'
        : 'text-stone-500'
    }`;

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-40 flex border-t border-stone-200 bg-white"
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      <Link href="/" className={linkClass('/')} aria-label="Today">
        <Home size={22} strokeWidth={1.75} aria-hidden="true" />
      </Link>
      <Link href="/history" className={linkClass('/history')} aria-label="History">
        <CalendarDays size={22} strokeWidth={1.75} aria-hidden="true" />
      </Link>
      <Link href="/progress" className={linkClass('/progress')} aria-label="Progress">
        <TrendingDown size={22} strokeWidth={1.75} aria-hidden="true" />
      </Link>
      <Link href="/settings" className={linkClass('/settings')} aria-label="Settings">
        <Settings size={22} strokeWidth={1.75} aria-hidden="true" />
      </Link>
    </nav>
  );
}
