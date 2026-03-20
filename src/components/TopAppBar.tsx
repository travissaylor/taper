"use client";

import { Flower2, Calendar } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

interface TopAppBarProps {
  rightActions?: ReactNode;
}

export function TopAppBar({ rightActions }: TopAppBarProps) {
  return (
    <header className="sticky top-0 z-40 bg-background">
      <div className="flex items-center justify-between px-4 py-3">
        {/* Brand */}
        <div className="flex items-center gap-2">
          <Flower2 className="h-6 w-6 text-primary" />
          <span className="font-headline text-2xl font-bold text-primary">
            Serenity
          </span>
        </div>

        {/* Right actions */}
        <div className="flex items-center gap-1">
          {rightActions ?? (
            <Link
              href="/history"
              className="rounded-full p-2 transition-colors hover:bg-surface-container"
              aria-label="Calendar"
            >
              <Calendar className="h-5 w-5 text-on-surface-variant" />
            </Link>
          )}
        </div>
      </div>

      {/* Subtle separator — not a CSS border */}
      <div className="h-px bg-surface-container-low opacity-50" />
    </header>
  );
}
