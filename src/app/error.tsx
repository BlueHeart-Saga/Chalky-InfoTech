'use client'; // Error boundaries must be Client Components

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { reloadOnceForError, reportClientError } from '@/lib/error-recovery';

/**
 * Error boundary for every page. The root layout (navbar and footer) stays on screen.
 * Transient errors are recovered with one automatic reload; otherwise a fallback is shown.
 */
export default function PageError({ error }: { error: Error & { digest?: string } }) {
  const [showFallback, setShowFallback] = useState(false);

  useEffect(() => {
    reportClientError(error, 'page');
    if (!reloadOnceForError()) {
      queueMicrotask(() => setShowFallback(true));
    }
  }, [error]);

  if (!showFallback) {
    return <div className="min-h-[60vh]" aria-busy="true" />;
  }

  return (
    <section className="min-h-[60vh] flex items-center justify-center px-6 pt-32 pb-20 text-center">
      <div className="max-w-md">
        <p className="text-xs font-bold uppercase tracking-widest text-[#7A1F5C] mb-3">Something went wrong</p>
        <h1 className="text-3xl md:text-4xl font-bold text-[#1A1A1A] mb-4">This page didn&apos;t load properly</h1>
        <p className="text-[#555555] mb-8">
          Please try again. If the problem continues, contact us at{' '}
          <a href="mailto:info@chalkyinfo.com" className="text-[#7A1F5C] font-semibold underline">
            info@chalkyinfo.com
          </a>
          .
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="px-6 py-3 rounded-full bg-[#7A1F5C] text-white font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7A1F5C]"
          >
            Try again
          </button>
          <Link
            href="/"
            className="px-6 py-3 rounded-full border border-[#7A1F5C] text-[#7A1F5C] font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7A1F5C]"
          >
            Go to homepage
          </Link>
        </div>
        {error.digest && <p className="mt-8 text-xs text-[#8A8A8A]">Reference: {error.digest}</p>}
      </div>
    </section>
  );
}
