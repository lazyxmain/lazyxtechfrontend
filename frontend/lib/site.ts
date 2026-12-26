/**
 * Single source of truth for company details + SEO.
 * Set NEXT_PUBLIC_SITE_URL in Netlify to the real production domain.
 */
// One canonical production origin for metadata, schema and sitemap URLs.
export const SITE_URL = 'https://www.lazyx.in';
export const SITE_NAME = 'LazyXTech';
// Other ways people search for the brand (helps Google match "lazyx", "lazyx tech").
export const SITE_ALT_NAMES = ['LazyX', 'LazyX Tech', 'Lazyx Tech', 'lazyx.in'];

export const COMPANY = {
  name: 'LazyXTech',
  email: 'lazyxcustomer@gmail.com',
  phone: '+919516366990',
  phoneDisplay: '+91 95163 66990',
  whatsapp: 'https://wa.me/919516366990',
  linkedin: 'https://www.linkedin.com/in/lazyx-teach-412125451',
  instagram: 'https://www.instagram.com/lazyxteach/',
  facebook: 'https://www.facebook.com/lazyxtech01/',
  clutch: 'https://clutch.co/profile/lazyxtech',
  // Service-area business, no public office yet. Fill only if a real office opens.
  streetAddress: '',
  postalCode: '',
  // Google Business Profile share link (e.g. https://maps.app.goo.gl/...) and its "ask for review" link.
  googleBusinessProfile: process.env.NEXT_PUBLIC_GBP_URL || 'https://maps.google.com/?cid=1021658806369826417',
  googleReviewUrl: process.env.NEXT_PUBLIC_GBP_REVIEW_URL || '',
  city: 'Bhopal',
  region: 'Madhya Pradesh',
  country: 'India',
  countryCode: 'IN',
  geo: { lat: 23.2599, lng: 77.4126 },
  supportMonths: 6,
  // Must match Google Business Profile hours exactly (NAP consistency).
  hours: 'Mon to Sat, 10:00 AM to 7:00 PM',
};

export const LOCATION_LABEL = `${COMPANY.city}, ${COMPANY.region}, ${COMPANY.country}`;

export const SITE_TITLE = 'Web Development Company in Bhopal, India | LazyXTech';
export const SITE_DESCRIPTION =
  'LazyXTech is a Bhopal-based web development company building custom Next.js and React websites, WordPress sites, Shopify stores and mobile apps for businesses across India.';

/** Professional, pre-formatted client email (opens the visitor's mail app). */
export function buildMailto(opts?: {
  service?: string;
  name?: string;
  company?: string;
  phone?: string;
  budget?: string;
  details?: string;
}) {
  const o = opts ?? {};
  const subject = `Project Inquiry${o.service ? ` - ${o.service}` : ''} | LazyXTech`;
  const body = [
    'Hello LazyXTech Team,',
    '',
    'I would like to discuss a project with you. Details are below.',
    '',
    `Name: ${o.name ?? ''}`,
    `Company / Business: ${o.company ?? ''}`,
    `Phone / WhatsApp: ${o.phone ?? ''}`,
    `Service needed: ${o.service ?? '(Website / WordPress / Shopify / Mobile App)'}`,
    `Budget range: ${o.budget ?? ''}`,
    'Expected timeline: ',
    '',
    'About the project:',
    o.details ?? '',
    '',
    'Please share the next steps and an estimated quote.',
    '',
    'Thank you.',
  ].join('\n');
  return `mailto:${COMPANY.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export const FAQS = [
  {
    q: 'What services does LazyXTech offer?',
    a: 'We build custom websites with Next.js and React, WordPress and Shopify websites and stores, sites on platforms like Wix, Framer and Lovable, SEO optimization and audits, and cross-platform mobile apps with React Native and Expo. Every development project includes 6 months of support after launch.',
  },
  {
    q: 'Where is LazyXTech located?',
    a: 'We are based in Bhopal, Madhya Pradesh, India. We work with businesses in Bhopal and across India, as well as clients abroad, over phone, WhatsApp, email and video calls.',
  },
  {
    q: 'Which technologies do you use?',
    a: 'Next.js, React, TypeScript and Tailwind CSS for websites; WordPress for content sites; Shopify for e-commerce; React Native with Expo for Android and iOS apps; and Node.js for backend and APIs.',
  },
  {
    q: 'Do you build mobile apps?',
    a: 'Yes. We build Android and iOS apps from a single codebase using React Native and Expo, which keeps development faster and maintenance simpler than building two separate apps.',
  },
  {
    q: 'What support do I get after the project is delivered?',
    a: 'Every project comes with 6 months of support after launch, covering bug fixes, compatibility and security updates, small content or design changes, and help over phone, WhatsApp or email.',
  },
  {
    q: 'How long will my project take?',
    a: 'It depends on scope. As a rough guide, a business website or WordPress site takes 1 to 4 weeks, a Shopify store 2 to 4 weeks, and a mobile app 6 to 12 weeks or more. You get a clear timeline in the proposal before work starts.',
  },
  {
    q: 'How do I get a quote?',
    a: 'Call or WhatsApp us on +91 95163 66990, email lazyxcustomer@gmail.com, or fill in the contact form. Tell us what you need and we will reply within one business day with questions or a proposal.',
  },
  {
    q: 'Will my website rank on Google?',
    a: 'We build every site SEO-ready: fast loading, mobile-first, clean structure, proper meta tags and sitemap. Nobody can honestly guarantee a ranking, but a technically strong site gives you the best foundation to rank.',
  },
];
