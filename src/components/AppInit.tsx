'use client';

import { useEffect } from 'react';

export function AppInit() {
  useEffect(() => {
    // Request persistent storage to prevent Safari ITP silent eviction
    if (navigator.storage?.persist) {
      navigator.storage.persist().then((persisted) => {
        if (!persisted) {
          console.warn(
            'Taper: Persistent storage not granted. Data may be evicted by the browser under storage pressure (Safari ITP).'
          );
        }
      });
    }

    // Register service worker for offline shell caching
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('/sw.js', { scope: '/', updateViaCache: 'none' })
        .catch((err) => {
          console.warn('Taper: Service worker registration failed:', err);
        });
    }
  }, []);

  return null;
}
