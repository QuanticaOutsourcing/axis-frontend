'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { optimoveTracking } from '@/lib/services/optimove-tracking';

export function PageViewTracker() {
  const pathname = usePathname();
  const lastPathname = useRef<string | null>(null);

  useEffect(() => {
    if (pathname && pathname !== lastPathname.current) {
      lastPathname.current = pathname;
      optimoveTracking.trackPageView(pathname);
    }
  }, [pathname]);

  return null;
}
