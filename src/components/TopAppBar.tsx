"use client";

import { Flower2 } from "lucide-react";

export function TopAppBar() {
  return (
    <header className="sticky top-0 z-40 bg-background">
      <div className="flex items-center px-4 py-3">
        {/* Brand */}
        <div className="flex items-center gap-2">
          <Flower2 className="h-6 w-6 text-primary" />
          <span className="font-headline text-2xl font-bold text-primary">
            Serenity
          </span>
        </div>
      </div>

      {/* Subtle separator — not a CSS border */}
      <div className="h-px bg-surface-container-low opacity-50" />
    </header>
  );
}
