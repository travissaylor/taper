'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { PenLine, TrendingDown, Clock, Settings } from 'lucide-react';

const tabs = [
  { href: '/', label: 'Log', icon: PenLine },
  { href: '/plan', label: 'Plan', icon: TrendingDown },
  { href: '/history', label: 'History', icon: Clock },
  { href: '/settings', label: 'Settings', icon: Settings },
] as const;

export function BottomNavBar() {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname.startsWith(href);
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 rounded-t-[2rem] bg-white/80 backdrop-blur-xl pb-8">
      <div className="h-px bg-outline-variant/20" />
      <div className="flex items-center justify-around px-2 pt-2">
        {tabs.map(({ href, label, icon: Icon }) => {
          const active = isActive(href);
          return (
            <Link
              key={href}
              href={href}
              className={`flex flex-col items-center gap-1 px-4 py-2 transition-colors active:scale-95 ${
                active
                  ? 'text-on-surface'
                  : 'text-on-surface-variant hover:text-primary'
              }`}
              aria-label={label}
            >
              <span
                className={`flex items-center justify-center rounded-full px-5 py-1.5 transition-colors ${
                  active ? 'bg-primary-container' : ''
                }`}
              >
                <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
              </span>
              <span className="font-label text-[11px] font-medium uppercase tracking-wide">
                {label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
