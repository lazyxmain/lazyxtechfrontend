'use client';

import { useEffect } from 'react';

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error('LazyXTech application error:', error); }, [error]);

  return (
    <html lang="en-IN">
      <body style={{ margin: 0, minHeight: '100vh', background: '#10110f', color: '#fff', fontFamily: 'Arial, sans-serif' }}>
        <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 24, textAlign: 'center' }}>
          <section style={{ maxWidth: 560 }}>
            <p style={{ color: '#b7ef55', letterSpacing: '.18em', fontSize: 12, textTransform: 'uppercase' }}>LazyXTech · System error</p>
            <h1 style={{ fontSize: 'clamp(2.2rem, 7vw, 4rem)', lineHeight: 1.05 }}>We&apos;re getting things back on track.</h1>
            <p style={{ color: '#b8b8b3', lineHeight: 1.7 }}>An unexpected application error occurred. Please try again.</p>
            {error.digest ? <p style={{ color: '#888', fontSize: 12 }}>Reference: {error.digest}</p> : null}
            <button onClick={() => reset()} style={{ marginTop: 20, padding: '14px 22px', border: 0, borderRadius: 10, background: '#b7ef55', color: '#10110f', fontWeight: 700, cursor: 'pointer' }}>Reload application</button>
          </section>
        </main>
      </body>
    </html>
  );
}
