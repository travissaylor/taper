'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export function TabBar() {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname.startsWith(href);
  };

  const linkClass = (href: string) =>
    `flex flex-1 flex-col items-center py-3 text-xs transition-colors duration-200 ${
      isActive(href)
        ? 'text-green-700 font-medium'
        : 'text-green-400'
    }`;

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-40 flex border-t border-green-200 bg-white"
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      <Link href="/" className={linkClass('/')}>
        <span className="text-base leading-none">●</span>
        <span className="mt-0.5">Today</span>
      </Link>
      <Link href="/history" className={linkClass('/history')}>
        <span className="text-base leading-none">◌</span>
        <span className="mt-0.5">History</span>
      </Link>
      <Link href="/settings" className={linkClass('/settings')}>
        <span className="text-base leading-none">⚙</span>
        <span className="mt-0.5">Settings</span>
      </Link>
    </nav>
  );
}
