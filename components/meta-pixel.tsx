'use client';

import Script from 'next/script';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';

/**
 * Meta (Facebook/Instagram) Pixel. Loads only when NEXT_PUBLIC_META_PIXEL_ID is set.
 * - PageView on every route change
 * - Contact when a visitor clicks a WhatsApp / phone / email link
 * - Lead is fired by the contact form (trackLead) with an eventID that the
 *   server repeats through the Conversions API, so Meta de-duplicates them.
 */
export const META_PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID || '';

type Fbq = (...args: unknown[]) => void;
function fbq(...args: unknown[]) {
  const f = (globalThis as unknown as { fbq?: Fbq }).fbq;
  if (f) f(...args);
}

export function trackLead(eventId: string, data?: Record<string, unknown>) {
  fbq('track', 'Lead', data || {}, { eventID: eventId });
}

export function MetaPixel() {
  const pathname = usePathname();
  const first = useRef(true);

  useEffect(() => {
    if (!META_PIXEL_ID) return;
    if (first.current) { first.current = false; return; } // first PageView is in the base code
    fbq('track', 'PageView');
  }, [pathname]);

  useEffect(() => {
    if (!META_PIXEL_ID) return;
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest?.('a');
      const href = a?.getAttribute('href') || '';
      if (/wa\.me|whatsapp/i.test(href)) fbq('track', 'Contact', { method: 'whatsapp' });
      else if (href.startsWith('tel:')) fbq('track', 'Contact', { method: 'phone' });
      else if (href.startsWith('mailto:')) fbq('track', 'Contact', { method: 'email' });
    };
    document.addEventListener('click', onClick, { capture: true });
    return () => document.removeEventListener('click', onClick, { capture: true });
  }, []);

  if (!META_PIXEL_ID) return null;
  return (
    <>
      <Script id="meta-pixel" strategy="afterInteractive">
        {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${META_PIXEL_ID}');fbq('track','PageView');`}
      </Script>
      <noscript>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img height="1" width="1" style={{ display: 'none' }} alt="" src={`https://www.facebook.com/tr?id=${META_PIXEL_ID}&ev=PageView&noscript=1`} />
      </noscript>
    </>
  );
}
