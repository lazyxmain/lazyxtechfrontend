/**
 * Reel concepts (problem -> solution stories). The planner picks one using the week's research
 * and our publishing history, so the same story is never repeated back to back.
 * Every line here is written by us; nothing claims numbers or clients we don't have.
 */
export const RECIPES = [
  {
    id: 'leaving-website',
    keywords: ['bounce', 'conversion', 'landing page', 'ux', 'website design', 'web design', 'customers', 'leads'],
    hook: { lines: ['WHY ARE', 'CUSTOMERS', 'LEAVING YOUR', 'WEBSITE?'], emphasis: 1 },
    pains: [{ label: 'Slow to load', icon: 'speed' }, { label: 'Confusing design', icon: 'maze' }, { label: 'No trust', icon: 'shield' }],
    solution: { headline: 'We build websites that keep customers', chips: ['Fast', 'Clear', 'Trusted'] },
    cta: { top: 'Ready to fix it?', button: 'DM “PROJECT”', site: 'lazyx.in' },
    vo: [
      'Why are customers leaving your website?',
      'Slow pages. Confusing design. No trust. So they leave.',
      'At LazyXTech, we build fast, clear websites that turn visitors into customers.',
      'DM us PROJECT. Let’s fix it.',
    ],
    caption: 'Your website gets visitors… but they leave in seconds? 👀\n\nSlow pages, confusing design and no trust signals push people away.\n\nWe build fast, clear websites that turn visitors into enquiries.\n\nWhich one is your site guilty of? Comment below 👇\n\nDM us PROJECT or visit lazyx.in',
    tags: '#webdesign #websitedesign #webdevelopment #ux #conversionrate #smallbusiness #startup #founder #businessgrowth #digitalmarketing #lazyxtech',
  },
  {
    id: 'speed',
    keywords: ['performance', 'page speed', 'core web vitals', 'slow', 'lighthouse', 'loading', 'speed'],
    hook: { lines: ['IS YOUR', 'SLOW WEBSITE', 'COSTING YOU', 'SALES?'], emphasis: 1 },
    pains: [{ label: 'Heavy images', icon: 'speed' }, { label: 'Endless loading', icon: 'cursor' }, { label: 'Lost on Google', icon: 'search' }],
    solution: { headline: 'We make websites load in a blink', chips: ['Fast', 'Optimised', 'Ranked'] },
    cta: { top: 'Want a faster site?', button: 'DM “PROJECT”', site: 'lazyx.in' },
    vo: [
      'Is your slow website costing you sales?',
      'Heavy images. Endless loading. Google pushes you down.',
      'LazyXTech rebuilds your site to load fast and rank better.',
      'DM us PROJECT today.',
    ],
    caption: 'Every extra second of loading costs you visitors ⏳\n\nHeavy images, bloated plugins and slow hosting quietly kill sales and rankings.\n\nWe build sites that load fast on every phone.\n\nHow fast does your site open? 👇\n\nDM us PROJECT or visit lazyx.in',
    tags: '#websitespeed #corewebvitals #seo #webdevelopment #webperformance #smallbusiness #ecommerce #startup #founder #lazyxtech',
  },
  {
    id: 'mobile',
    keywords: ['mobile', 'responsive', 'phone', 'android', 'ios', 'mobile first'],
    hook: { lines: ['DOES YOUR', 'WEBSITE BREAK', 'ON A', 'PHONE?'], emphasis: 1 },
    pains: [{ label: 'Tiny buttons', icon: 'phone' }, { label: 'Broken layout', icon: 'maze' }, { label: 'Hard to buy', icon: 'cursor' }],
    solution: { headline: 'We design mobile first, always', chips: ['Responsive', 'Easy', 'Fast'] },
    cta: { top: 'Fix your mobile site', button: 'DM “PROJECT”', site: 'lazyx.in' },
    vo: [
      'Does your website break on a phone?',
      'Tiny buttons. Broken layout. Customers give up.',
      'LazyXTech designs mobile first, so every tap feels easy.',
      'DM us PROJECT now.',
    ],
    caption: 'Most of your visitors are on their phones 📱\n\nIf buttons are tiny and the layout breaks, they leave before they buy.\n\nWe design mobile first, so every tap feels easy.\n\nHave you checked your site on a phone today? 👇\n\nDM us PROJECT or visit lazyx.in',
    tags: '#mobilefirst #responsivedesign #webdesign #uxdesign #webdevelopment #smallbusiness #startup #founder #lazyxtech',
  },
  {
    id: 'seo',
    keywords: ['seo', 'google', 'search', 'ranking', 'organic', 'traffic', 'ai search'],
    hook: { lines: ['WHY CAN’T', 'CUSTOMERS', 'FIND YOU ON', 'GOOGLE?'], emphasis: 1 },
    pains: [{ label: 'Not on page one', icon: 'search' }, { label: 'Slow pages', icon: 'speed' }, { label: 'Zero leads', icon: 'cursor' }],
    solution: { headline: 'We build websites Google loves', chips: ['SEO ready', 'Fast', 'Found'] },
    cta: { top: 'Get found online', button: 'DM “PROJECT”', site: 'lazyx.in' },
    vo: [
      'Why can’t customers find you on Google?',
      'Not on page one. Slow pages. No leads coming in.',
      'LazyXTech builds SEO ready websites, so customers find you first.',
      'DM us PROJECT.',
    ],
    caption: 'If customers can’t find you on Google, you don’t exist to them 🔍\n\nWe build SEO ready websites: fast, structured and easy for Google to understand.\n\nWhere does your business show up today? 👇\n\nDM us PROJECT or visit lazyx.in',
    tags: '#seo #googleranking #localseo #webdevelopment #digitalmarketing #smallbusiness #startup #founder #lazyxtech',
  },
  {
    id: 'trust',
    keywords: ['trust', 'reviews', 'credibility', 'brand', 'security', 'scam', 'https'],
    hook: { lines: ['DOES YOUR', 'WEBSITE LOOK', 'TRUSTWORTHY', 'ENOUGH?'], emphasis: 2 },
    pains: [{ label: 'Outdated look', icon: 'maze' }, { label: 'No reviews', icon: 'shield' }, { label: 'Not secure', icon: 'shield' }],
    solution: { headline: 'We design websites people trust', chips: ['Modern', 'Secure', 'Credible'] },
    cta: { top: 'Look as good as you are', button: 'DM “PROJECT”', site: 'lazyx.in' },
    vo: [
      'Does your website look trustworthy enough?',
      'Outdated design. No reviews. Not secure. People don’t risk it.',
      'LazyXTech designs modern, secure websites that build trust in seconds.',
      'DM us PROJECT.',
    ],
    caption: 'People judge your business in seconds 👀\n\nAn outdated look, no reviews and no padlock make visitors doubt you.\n\nWe design modern, secure websites that build trust fast.\n\nWhat makes you trust a website? 👇\n\nDM us PROJECT or visit lazyx.in',
    tags: '#branding #webdesign #trust #websitedesign #smallbusiness #startup #founder #businessgrowth #lazyxtech',
  },
  {
    id: 'no-cta',
    keywords: ['call to action', 'cta', 'conversion', 'funnel', 'leads', 'sales', 'enquiries'],
    hook: { lines: ['VISITORS BUT', 'NO ENQUIRIES', 'ON YOUR', 'WEBSITE?'], emphasis: 1 },
    pains: [{ label: 'No clear button', icon: 'cursor' }, { label: 'Too much text', icon: 'maze' }, { label: 'Hidden contact', icon: 'phone' }],
    solution: { headline: 'We design websites that convert', chips: ['Clear', 'Simple', 'Converts'] },
    cta: { top: 'Turn visits into leads', button: 'DM “PROJECT”', site: 'lazyx.in' },
    vo: [
      'Getting visitors, but no enquiries?',
      'No clear button. Too much text. Contact details hidden.',
      'LazyXTech designs pages with one clear next step, so visitors reach out.',
      'DM us PROJECT.',
    ],
    caption: 'Traffic without enquiries is just noise 📉\n\nOne clear button, less text and easy contact can change everything.\n\nWe design websites that guide visitors to reach out.\n\nWhat stops you from contacting a business online? 👇\n\nDM us PROJECT or visit lazyx.in',
    tags: '#conversionrate #landingpage #webdesign #leadgeneration #smallbusiness #startup #founder #marketing #lazyxtech',
  },
];

export const LOOKS = [
  { skin: '#C68642', hair: '#15121a', hoodie: '#04CFA5', hairStyle: 'short' },
  { skin: '#8D5524', hair: '#0f0d12', hoodie: '#3B6BFF', hairStyle: 'bun' },
  { skin: '#E0AC69', hair: '#2a1a12', hoodie: '#04CFA5', hairStyle: 'cap' },
  { skin: '#A0663C', hair: '#18120f', hoodie: '#7C5CFF', hairStyle: 'short' },
  { skin: '#F1C27D', hair: '#3b2416', hoodie: '#FF8A4C', hairStyle: 'bun' },
];
