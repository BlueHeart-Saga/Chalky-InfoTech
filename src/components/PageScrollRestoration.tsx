'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

const NAVBAR_OFFSET_PX = 90;

/**
 * Ensures the page scrolls to the top on route change, or cleanly to the
 * target element when a URL hash fragment (e.g. /about#philosophy) is present.
 */
export default function PageScrollRestoration() {
  const pathname = usePathname();

  useEffect(() => {
    const hash = window.location.hash;

    if (!hash) {
      window.scrollTo({
        top: 0,
        left: 0,
        behavior: 'instant' as ScrollBehavior,
      });
      return;
    }

    const targetId = decodeURIComponent(hash.slice(1));
    let cancelled = false;
    let debounceTimer: number | null = null;

    const cancelOnUserScroll = () => {
      cancelled = true;
    };

    window.addEventListener('wheel', cancelOnUserScroll, { passive: true, once: true });
    window.addEventListener('touchstart', cancelOnUserScroll, { passive: true, once: true });

    const alignToTarget = (behavior: ScrollBehavior = 'smooth') => {
      if (cancelled) return;
      const el = document.getElementById(targetId);
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (Math.abs(rect.top - NAVBAR_OFFSET_PX) <= 8) return;
      const top = Math.max(0, rect.top + window.scrollY - NAVBAR_OFFSET_PX);
      window.scrollTo({ top, left: 0, behavior });
    };

    // Observe DOM/layout shifts (e.g., Suspense / dynamic() sections hydrating above the target)
    const scheduleAlign = () => {
      if (cancelled) return;
      if (debounceTimer !== null) window.clearTimeout(debounceTimer);
      debounceTimer = window.setTimeout(() => alignToTarget('smooth'), 60);
    };

    const mutationObserver = new MutationObserver(scheduleAlign);
    mutationObserver.observe(document.body, { childList: true, subtree: true });

    const resizeObserver = new ResizeObserver(scheduleAlign);
    resizeObserver.observe(document.body);

    // Initial alignment attempts + hard stop after 1800ms
    const initialTimer = window.setTimeout(() => alignToTarget('smooth'), 50);
    const stopTimer = window.setTimeout(() => {
      cancelled = true;
      mutationObserver.disconnect();
      resizeObserver.disconnect();
    }, 1800);

    return () => {
      cancelled = true;
      if (debounceTimer !== null) window.clearTimeout(debounceTimer);
      window.clearTimeout(initialTimer);
      window.clearTimeout(stopTimer);
      mutationObserver.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener('wheel', cancelOnUserScroll);
      window.removeEventListener('touchstart', cancelOnUserScroll);
    };
  }, [pathname]);

  return null;
}
