'use client'; // Error boundaries must be Client Components

import { useEffect, useState } from 'react';
import { reloadOnceForError, reportClientError } from '@/lib/error-recovery';

/**
 * Replaces the root layout when it fails (this is what showed Next's plain "This page couldn't load"
 * screen). Transient errors are recovered with one automatic reload; otherwise a branded fallback is
 * shown. Inline styles are used because the app's global CSS and fonts may be what failed to load.
 */
export default function GlobalError({ error }: { error: Error & { digest?: string } }) {
  const [showFallback, setShowFallback] = useState(false);

  useEffect(() => {
    reportClientError(error, 'global');
    if (!reloadOnceForError()) {
      queueMicrotask(() => setShowFallback(true));
    }
  }, [error]);

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#ffffff',
          color: '#1A1A1A',
          fontFamily: 'Poppins, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
          textAlign: 'center',
          padding: '24px',
        }}
      >
        <title>Chalky Infotech</title>
        {showFallback ? (
          <main style={{ maxWidth: 440 }}>
            <p
              style={{
                fontSize: 12,
                fontWeight: 700,
                letterSpacing: '0.15em',
                textTransform: 'uppercase',
                color: '#7A1F5C',
                margin: '0 0 12px',
              }}
            >
              Chalky Infotech
            </p>
            <h1 style={{ fontSize: 30, fontWeight: 700, margin: '0 0 16px' }}>This page didn&apos;t load properly</h1>
            <p style={{ color: '#555555', lineHeight: 1.6, margin: '0 0 28px' }}>
              Please try again. If the problem continues, contact us at{' '}
              <a href="mailto:info@chalkyinfo.com" style={{ color: '#7A1F5C', fontWeight: 600 }}>
                info@chalkyinfo.com
              </a>
              .
            </p>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => window.location.reload()}
                style={{
                  padding: '12px 24px',
                  borderRadius: 999,
                  border: 'none',
                  background: '#7A1F5C',
                  color: '#ffffff',
                  fontWeight: 600,
                  fontSize: 15,
                  cursor: 'pointer',
                }}
              >
                Try again
              </button>
              {/* A plain link (not next/link): the client router may be what failed */}
              {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
              <a
                href="/"
                style={{
                  padding: '12px 24px',
                  borderRadius: 999,
                  border: '1px solid #7A1F5C',
                  color: '#7A1F5C',
                  fontWeight: 600,
                  fontSize: 15,
                  textDecoration: 'none',
                }}
              >
                Go to homepage
              </a>
            </div>
            {error.digest && (
              <p style={{ marginTop: 32, fontSize: 12, color: '#8A8A8A' }}>Reference: {error.digest}</p>
            )}
          </main>
        ) : (
          <div aria-busy="true" />
        )}
      </body>
    </html>
  );
}
