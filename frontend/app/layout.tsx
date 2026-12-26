import './globals.css';
import type { Metadata, Viewport } from 'next';
import { Inter, Space_Grotesk, JetBrains_Mono } from 'next/font/google';
import { ThemeProvider } from '@/components/theme-provider';
import {
  COMPANY,
  LOCATION_LABEL,
  SITE_DESCRIPTION,
  SITE_ALT_NAMES,
  SITE_NAME,
  SITE_TITLE,
  SITE_URL,
} from '@/lib/site';
import { SERVICES } from '@/lib/services';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { MetaPixel } from '@/components/meta-pixel';

const sans = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const display = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
  weight: ['500', '600', '700'],
});

const mono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
  weight: ['400', '500'],
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#F0ECE5' },
    { media: '(prefers-color-scheme: dark)', color: '#0A0A0A' },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  alternates: { canonical: '/' },
  category: 'technology',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: '/',
    type: 'website',
    siteName: SITE_NAME,
    locale: 'en_IN',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'LazyXTech web development company in India - custom websites, e-commerce and mobile apps',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: ['/og-image.png'],
  },
  verification: {
    other: {
      'msvalidate.01': 'D3F1A2B1DB040F04537A2CCFC09BF0AC',
    },
  },
  formatDetection: { telephone: false, email: false, address: false },
};

const address = {
  '@type': 'PostalAddress',
  ...(COMPANY.streetAddress ? { streetAddress: COMPANY.streetAddress } : {}),
  ...(COMPANY.postalCode ? { postalCode: COMPANY.postalCode } : {}),
  addressLocality: COMPANY.city,
  addressRegion: COMPANY.region,
  addressCountry: COMPANY.countryCode,
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: SITE_NAME,
      alternateName: SITE_ALT_NAMES,
      url: SITE_URL,
      legalName: SITE_NAME,
      logo: `${SITE_URL}/logo.png`,
      email: COMPANY.email,
      telephone: COMPANY.phone,
      address,
      sameAs: [COMPANY.linkedin, COMPANY.instagram, COMPANY.facebook, COMPANY.clutch, ...(COMPANY.googleBusinessProfile ? [COMPANY.googleBusinessProfile] : [])],
      contactPoint: {
        '@type': 'ContactPoint',
        telephone: COMPANY.phone,
        email: COMPANY.email,
        contactType: 'customer support',
        areaServed: ['IN', 'US', 'GB', 'CA', 'AU', 'AE'],
        availableLanguage: ['English', 'Hindi'],
      },
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SITE_NAME,
      alternateName: SITE_ALT_NAMES,
      description: SITE_DESCRIPTION,
      inLanguage: 'en-IN',
      publisher: { '@id': `${SITE_URL}/#organization` },
    },
    {
      '@type': 'ProfessionalService',
      '@id': `${SITE_URL}/#localbusiness`,
      name: SITE_NAME,
      alternateName: SITE_ALT_NAMES,
      description: SITE_DESCRIPTION,
      url: SITE_URL,
      image: `${SITE_URL}/og-image.png`,
      email: COMPANY.email,
      telephone: COMPANY.phone,
      address,
      // Service-area business (team works remotely from Bhopal): no street address or map pin.
      areaServed: [
        { '@type': 'Country', name: 'India' },
        { '@type': 'City', name: COMPANY.city },
        { '@type': 'City', name: 'Indore' },
        { '@type': 'State', name: COMPANY.region },
      ],
      knowsAbout: [
        'Website development',
        'WordPress development',
        'Shopify development',
        'React Native app development',
        'Next.js',
      ],
      sameAs: [COMPANY.linkedin, COMPANY.instagram, COMPANY.facebook, COMPANY.clutch, ...(COMPANY.googleBusinessProfile ? [COMPANY.googleBusinessProfile] : [])],
      ...(COMPANY.googleBusinessProfile ? { hasMap: COMPANY.googleBusinessProfile } : {}),
      priceRange: '₹₹',
      openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], opens: '10:00', closes: '19:00' }],
      parentOrganization: { '@id': `${SITE_URL}/#organization` },
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: `Web and app development services in ${LOCATION_LABEL}`,
        itemListElement: SERVICES.map((s) => ({
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: s.title,
            url: `${SITE_URL}/services/${s.slug}`,
          },
        })),
      },
    },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en-IN"
      suppressHydrationWarning
      className={`${sans.variable} ${display.variable} ${mono.variable}`}
    >
      <body className="font-sans antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
          disableTransitionOnChange
        >
          {children}
          <Analytics />
          <SpeedInsights />
          <MetaPixel />
        </ThemeProvider>
      </body>
    </html>
  );
}
