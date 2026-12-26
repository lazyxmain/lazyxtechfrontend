/**
 * Bhopal landing pages (/bhopal/<slug>), one per service people search for locally.
 * Each page must stay useful on its own: real scope, real prices (same as /pricing) and
 * questions people actually ask. Never copy one page and swap the service name:
 * Google treats that as doorway pages and it hurts the whole site.
 */
export type LocalPage = {
  slug: string;
  /** short name for links */
  name: string;
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  h1: string;
  intro: string;
  serviceSlug: string;
  /** Lowest price in INR, used in the Service schema. Same as /pricing. */
  priceFrom: number;
  pricing: { heading: string; intro: string; rows: [string, string, string][] };
  sections: { heading: string; intro?: string; items: [string, string][] }[];
  steps: [string, string][];
  projects?: string[];
  guides: { href: string; label: string }[];
  faqs: [string, string][];
};

export const LOCAL_PAGES: LocalPage[] = [
  {
    slug: 'website-development',
    name: 'Website development in Bhopal',
    metaTitle: 'Web Development Company in Bhopal | LazyXTech',
    metaDescription:
      'Looking for a web development company in Bhopal? LazyXTech builds fast, mobile-first business websites with SEO setup, WhatsApp enquiries and full ownership. Get a written quote.',
    keywords: ['website development company in Bhopal', 'web development company Bhopal', 'website design Bhopal', 'website designer in Bhopal', 'website developer Bhopal', 'website development cost Bhopal'],
    h1: 'Web Development Company in Bhopal',
    intro:
      'LazyXTech is a Bhopal-based web development team building business websites, custom Next.js and React experiences, WordPress sites and online stores. We plan every project around mobile usability, clear customer journeys, search-friendly structure and enquiries by call or WhatsApp. Website projects start at ₹14,999, with scope and ownership explained in writing before work begins.',
    serviceSlug: 'custom-website-development',
    priceFrom: 14999,
    pricing: {
      heading: 'Website development cost in Bhopal',
      intro: 'These are our starting prices. The final quote depends on the number of pages, features and how much content is ready. Domain and hosting are billed in your own name, separately.',
      rows: [
        ['Starter website', 'From ₹14,999', 'Up to 5 pages, mobile design, contact form, WhatsApp button and basic SEO. Suits a new shop, consultant or local service.'],
        ['Business website', 'From ₹34,999', '10 to 12 pages, custom design, blog or CMS, analytics, Search Console and 6 months of support.'],
        ['Web portal or custom system', 'From ₹1,49,999', 'Logins, dashboards, payments and integrations, such as student or patient portals.'],
      ],
    },
    sections: [
      {
        heading: 'What a local business website needs',
        intro: 'Most enquiries here start on a phone and end on a call or WhatsApp. So we plan the site around that.',
        items: [
          ['Coaching institutes and schools', 'Course pages with fees and batch timings, results, faculty details and an admission enquiry form that reaches your phone.'],
          ['Clinics and doctors', 'Doctor profile, timings, treatments explained in simple words, directions and an appointment request.'],
          ['Restaurants, cafes and hotels', 'A menu people can read without downloading a PDF, photos, directions and direct booking or ordering.'],
          ['Builders and real estate', 'A page per project with location, floor plans, RERA number, brochure and a site visit form.'],
        ],
      },
      {
        heading: 'WordPress or a custom coded site?',
        items: [
          ['Choose WordPress when', 'you want to edit pages and publish posts yourself, and the site is mainly information. It is quicker to launch and easy to hand over.'],
          ['Choose Next.js when', 'speed matters a lot, you expect paid ad traffic, or you will add logins, booking or payments later.'],
          ['Not sure?', 'Tell us what the site has to do. If the cheaper option is enough, we will say so.'],
        ],
      },
    ],
    steps: [
      ['Talk', 'A short call about your business, customers and budget, in Hindi or English.'],
      ['Written quote', 'Page list, features, price and dates on paper.'],
      ['Design', 'You see the home page first and we change it until you are happy.'],
      ['Build and test', 'We test on real phone sizes, check speed and connect forms.'],
      ['Launch', 'Domain, SSL, Search Console and analytics set up in your accounts.'],
    ],
    projects: ['neuroexperts-group', 'bakhul-education'],
    guides: [
      { href: '/blog/website-development-cost-in-bhopal-for-2027-price-guide', label: 'What decides the price of a website' },
      { href: '/blog/website-development-company-in-bhopal-2027-standards', label: 'What a good website company should deliver' },
      { href: '/blog/website-for-coaching-institute-in-bhopal-pages-forms-seo', label: 'Websites for coaching institutes' },
      { href: '/blog/clinic-website-bhopal-patient-booking-trust-guide', label: 'Websites for clinics' },
    ],
    faqs: [
      ['How much does a website cost in Bhopal?', 'Our websites start at ₹14,999 for up to 5 pages and ₹34,999 for a 10 to 12 page business website with a CMS and 6 months of support. Portals and custom systems start at ₹1,49,999. Domain and hosting are extra and stay in your name.'],
      ['How many days will it take?', 'A small site usually takes 1 to 2 weeks and a business website 2 to 4 weeks, once we have your content and photos. Late content is the most common reason for delay, so we send you a checklist on day one.'],
      ['Will I own the website?', 'Yes. The domain, hosting, code and Google accounts are in your name. You can move to another developer whenever you like.'],
      ['Can you redesign my old website?', 'Yes. We keep the pages that already get visitors from Google, redirect old links properly, and rebuild the rest so you do not lose rankings.'],
      ['Can the website be in Hindi?', 'Yes. We build Hindi, English or bilingual websites. You can send content in either language.'],
    ],
  },
  {
    slug: 'mobile-app-development',
    name: 'App development in Bhopal',
    metaTitle: 'App Development Company in Bhopal | Android & iOS',
    metaDescription:
      'Android and iPhone app development in Bhopal with React Native. One codebase, Play Store and App Store launch, admin panel and 6 months of support.',
    keywords: ['app development company in Bhopal', 'mobile app development Bhopal', 'Android app developer Bhopal', 'iOS app development Bhopal', 'React Native developer Bhopal'],
    h1: 'Mobile App Development Company in Bhopal',
    intro:
      'We build Android and iPhone apps from one React Native codebase, along with the admin panel and server behind them. You get store-ready apps, published in your own developer accounts, without paying for two separate builds.',
    serviceSlug: 'app-development',
    priceFrom: 149999,
    pricing: {
      heading: 'App development cost in Bhopal',
      intro: 'An app is never only the screens on the phone. The server, admin panel and testing are part of the cost, so ask every company whether their quote includes them. Ours does.',
      rows: [
        ['First version (MVP)', 'From ₹1,49,999', 'Login, 5 to 8 main screens, a basic admin panel and notifications. Good for testing an idea with real users.'],
        ['Business app', 'Quoted after scope', 'Payments, bookings or orders, roles for staff, reports and links to your existing software.'],
        ['Store accounts', 'Paid to Google and Apple', 'Google Play has a one-time registration fee and Apple charges every year. Both accounts are in your name.'],
      ],
    },
    sections: [
      {
        heading: 'Do you need an app, or is a website enough?',
        intro: 'We ask this first, because an app costs more to build and to maintain.',
        items: [
          ['An app makes sense when', 'the same people will use it every week: students, delivery staff, members, patients with repeat visits, or your own field team.'],
          ['A website is better when', 'most people will visit once to check your service, price or location. Nobody installs an app for that.'],
          ['The middle path', 'Start with a mobile website that has login, see who comes back, then build the app around what they use.'],
        ],
      },
      {
        heading: 'Apps we can build for local businesses',
        items: [
          ['Coaching and schools', 'Attendance, tests, notes, fee reminders and parent updates.'],
          ['Ordering and delivery', 'Customer ordering, live order status and a simple screen for delivery staff.'],
          ['Appointments', 'Slots, reminders and visit history for clinics, salons and service centres.'],
          ['Field and sales teams', 'Visit logs, photos, location and daily reports that also work with a weak network.'],
        ],
      },
    ],
    steps: [
      ['Scope', 'We list every screen and cut the ones version one does not need.'],
      ['Clickable design', 'You try the app flow on your phone before any code is written.'],
      ['Build in stages', 'You get a test app to install at every stage.'],
      ['Testing', 'We check low-cost Android phones, slow networks and iPhones.'],
      ['Store launch', 'We prepare the listing, handle review comments and publish.'],
    ],
    projects: ['bakhul-hrm', 'bakhul-education'],
    guides: [
      { href: '/blog/app-development-company-in-bhopal-costs-timeline-guide', label: 'App cost and timeline guide' },
      { href: '/blog/react-native-vs-native-apps-cost-speed-quality-in-2027', label: 'React Native or native apps?' },
      { href: '/blog/how-to-build-an-mvp-in-8-weeks-scope-stack-and-budget', label: 'How to build an MVP in 8 weeks' },
    ],
    faqs: [
      ['How much does it cost to make an app in Bhopal?', 'Our app projects start at ₹1,49,999 for a focused first version with a basic admin panel. The price goes up with payments, live tracking, chat, multiple user roles and links to other software.'],
      ['How long does app development take?', 'Plan for 6 to 12 weeks for a first version. Store review adds a few days, and new personal Google Play accounts have to complete a testing period before the app can go public.'],
      ['Will the app work on both Android and iPhone?', 'Yes. We use React Native, so both apps come from one codebase. If most of your users are on Android, we can launch there first and add iPhone later.'],
      ['Who owns the source code?', 'You do. The code and the Play Store and App Store accounts are in your name.'],
      ['What happens after launch?', 'You get 6 months of support for bugs, small changes and updates required by new Android and iOS versions.'],
    ],
  },
  {
    slug: 'ecommerce-website',
    name: 'E-commerce websites in Bhopal',
    metaTitle: 'Ecommerce Website Development in Bhopal | Shopify',
    metaDescription:
      'Online store development in Bhopal from ₹64,999. Shopify and WooCommerce stores with UPI, COD, shipping and GST setup, ready to sell across India.',
    keywords: ['ecommerce website development Bhopal', 'Shopify developer Bhopal', 'online store Bhopal', 'ecommerce website Bhopal', 'WooCommerce developer Bhopal'],
    h1: 'E-commerce Website Development in Bhopal',
    intro:
      'We set up online stores for shops, boutiques and brands in Bhopal that want to sell beyond walk-in customers. Products, UPI and card payments, cash on delivery, courier and GST settings are all ready before launch.',
    serviceSlug: 'shopify-development',
    priceFrom: 64999,
    pricing: {
      heading: 'Online store cost',
      intro: 'Look at the monthly cost as well as the build price. This is where most first-time store owners get a surprise.',
      rows: [
        ['Store design and setup', 'From ₹64,999', 'Shopify or WooCommerce, collections, payments, shipping, policies and 6 months of support.'],
        ['Platform', 'Monthly or yearly', 'Shopify charges a monthly plan. WooCommerce has no licence fee but needs good hosting and upkeep.'],
        ['Payment gateway', 'Per order', 'Gateways take a small percentage of each online payment. Rates depend on the provider and method.'],
      ],
    },
    sections: [
      {
        heading: 'Shopify or WooCommerce?',
        items: [
          ['Shopify', 'Best if you want to run the store yourself without worrying about hosting, security or updates. Easy to use from a phone.'],
          ['WooCommerce', 'Best if you already have a WordPress site, sell a small range, or want to avoid a monthly platform plan.'],
          ['Custom store', 'Only worth it for unusual needs, such as dealer pricing, made-to-order products or links with billing software.'],
        ],
      },
      {
        heading: 'What we set up before your first order',
        items: [
          ['Payments', 'UPI, cards, net banking and cash on delivery, with a real test order on each.'],
          ['Shipping', 'Courier rates by weight and pin code, order tracking messages and a return process.'],
          ['Tax and policies', 'GST rates on products, invoices, and refund, shipping and privacy pages that payment gateways ask for.'],
          ['Product pages', 'Clear photos, size or material details, delivery time and WhatsApp help on every product.'],
        ],
      },
    ],
    steps: [
      ['Product list', 'You share products, prices and photos in a simple sheet we provide.'],
      ['Store design', 'Home, collection and product pages designed for phones first.'],
      ['Setup', 'Payments, couriers, taxes, policies and order messages.'],
      ['Test orders', 'We place real orders, a refund and a cancellation.'],
      ['Launch and training', 'We show you how to add products and handle orders.'],
    ],
    guides: [
      { href: '/blog/shopify-store-launch-checklist-10-steps-before-your-first-sale', label: 'Shopify launch checklist' },
      { href: '/blog/signs-your-business-website-needs-a-redesign', label: 'Signs your site needs a redesign' },
    ],
    faqs: [
      ['How much does an e-commerce website cost in Bhopal?', 'Our online stores start at ₹64,999 including design, product and collection setup, payments, shipping and 6 months of support. The Shopify plan, domain and payment gateway charges are paid directly by you.'],
      ['Do I need GST to sell online?', 'It depends on what you sell, your turnover and whether you sell to other states or through marketplaces. Please confirm with your CA. We set up the store to match what they advise.'],
      ['Can customers pay with UPI and cash on delivery?', 'Yes. We set up UPI, cards, net banking and cash on delivery. You can limit cash on delivery by order value or pin code to reduce returns.'],
      ['Can I manage the store myself?', 'Yes. We train you to add products, change prices, create offers and process orders from your phone or laptop.'],
      ['How will people find my store?', 'We set up product SEO and connect Google Merchant Center and your Instagram shop where eligible. New stores normally also need ads or social content, and we will be honest about that from the start.'],
    ],
  },
  {
    slug: 'seo-services',
    name: 'SEO services in Bhopal',
    metaTitle: 'SEO Company in Bhopal | Local SEO & Google Maps',
    metaDescription:
      'SEO services in Bhopal: Google Maps and Business Profile, local pages, technical fixes and monthly reports from Search Console. No fake ranking promises.',
    keywords: ['SEO company in Bhopal', 'SEO services in Bhopal', 'SEO agency Bhopal', 'local SEO Bhopal', 'Google Business Profile Bhopal', 'SEO expert in Bhopal'],
    h1: 'SEO Company in Bhopal for Local Search and Google Maps',
    intro:
      'We help Bhopal businesses get found when someone nearby searches for what they sell. The work covers your Google Business Profile, your website and the places that mention you, and every report uses numbers from your own Search Console.',
    serviceSlug: 'seo-optimization',
    priceFrom: 0,
    pricing: {
      heading: 'What decides the cost of SEO',
      intro: 'We quote after a free look at your site, because a dentist in one area and a store selling across India need very different amounts of work.',
      rows: [
        ['One-time setup', 'Fixed quote', 'Technical fixes, page titles, schema, Search Console and Business Profile set up once, properly.'],
        ['Monthly local SEO', 'Monthly quote', 'New local pages and posts, profile updates, listings, review process and a report.'],
        ['Wider India SEO', 'Monthly quote', 'More content and links, for businesses that sell outside Bhopal.'],
      ],
    },
    sections: [
      {
        heading: 'How local ranking works',
        intro: 'Google says its local results are based mainly on three things. You can control two of them.',
        items: [
          ['Relevance', 'How well your profile and pages match the search. The right category, services and clear pages do most of this work.'],
          ['Distance', 'How far you are from the person searching. Nobody can change this, so be careful of anyone who says they can put you first across the whole city.'],
          ['Prominence', 'How well known you are: genuine reviews, links, and the same business details across the web.'],
        ],
      },
      {
        heading: 'What we do each month',
        items: [
          ['Business Profile', 'Categories, services, photos, posts and replies to reviews and questions.'],
          ['Website', 'Speed, titles, internal links, and pages for each service you want calls for.'],
          ['Listings', 'The same name, phone and website on JustDial, IndiaMART, Bing Places and directories that matter in your trade.'],
          ['Report', 'Searches, positions, clicks and calls, with what changed and what we will do next.'],
        ],
      },
      {
        heading: 'What we will not do',
        items: [
          ['Guarantee a number one spot', 'Google itself warns against companies that promise this.'],
          ['Buy reviews or links', 'It can get your profile suspended, and rebuilding takes months.'],
        ],
      },
    ],
    steps: [
      ['Free check', 'We look at your site, profile and the businesses ranking above you.'],
      ['Fix the base', 'Indexing, speed, titles and Business Profile details.'],
      ['Build pages', 'One strong page for each service that brings customers.'],
      ['Grow trust', 'Listings, reviews from real customers and local links.'],
      ['Measure', 'We review Search Console monthly and adjust.'],
    ],
    guides: [
      { href: '/blog/local-seo-bhopal-how-to-show-up-on-google-maps', label: 'How to show up on Google Maps' },
      { href: '/blog/signs-your-business-website-needs-a-redesign', label: 'Is your website holding you back?' },
    ],
    faqs: [
      ['How long does SEO take in Bhopal?', 'Local searches with low competition can move in 2 to 4 months. Popular searches usually need 6 months or more. A new domain takes longer than one with some history.'],
      ['Can you guarantee the first position on Google?', 'No, and nobody honestly can. We commit to the work, share your real numbers each month and explain what moved.'],
      ['My business does not show on Google Maps. Why?', 'Common reasons are an unverified or suspended profile, the wrong main category, details that do not match your website, or very few reviews. We check each of these first.'],
      ['Do I need a website for local SEO?', 'You can appear on Maps without one, but a website with clear service pages helps Google understand you and gives customers a reason to call.'],
      ['Should I run Google Ads or do SEO?', 'Ads bring calls now and stop when the budget stops. SEO is slower but keeps working. If you need customers this month, start with a small ad budget and build SEO alongside.'],
    ],
  },
  {
    slug: 'custom-software-development',
    name: 'Custom software in Bhopal',
    metaTitle: 'Custom Software Development in Bhopal | CRM, ERP, HRM',
    metaDescription:
      'Custom software development in Bhopal: CRM, HRM, billing, hotel and institute management systems. Built around your process, with code you own.',
    keywords: ['custom software development Bhopal', 'software developer in Bhopal', 'CRM software Bhopal', 'ERP software Bhopal', 'HRM software Bhopal', 'school management software Bhopal', 'hotel management software Bhopal'],
    h1: 'Custom Software Development in Bhopal',
    intro:
      'When registers, Excel sheets and WhatsApp groups stop working, we replace them with one system built around how your team already works. We have built HR, hotel and education software that is live today.',
    serviceSlug: 'custom-website-development',
    priceFrom: 149999,
    pricing: {
      heading: 'What custom software costs',
      intro: 'We start with the one process that wastes the most time. A smaller first version costs less and shows you quickly if the system is worth extending.',
      rows: [
        ['First module', 'From ₹1,49,999', 'One process end to end, for example attendance and payroll, or bookings and billing.'],
        ['Full system', 'Quoted by module', 'More modules, staff roles, reports and links with payment, SMS or WhatsApp services.'],
        ['Running cost', 'Monthly', 'Cloud hosting, backups and message charges, paid from your own accounts. We estimate these before you start.'],
      ],
    },
    sections: [
      {
        heading: 'Systems we build',
        items: [
          ['HR and payroll', 'Employee records, attendance, leave, payroll and performance in one dashboard.'],
          ['Hotels and restaurants', 'Bookings, front desk, billing, kitchen orders and daily reports.'],
          ['Schools and coaching', 'Admissions, fees, batches, attendance and parent communication.'],
          ['Sales and CRM', 'Every enquiry from the website, calls and WhatsApp in one list, with follow-up reminders.'],
        ],
      },
      {
        heading: 'Ready-made or custom?',
        items: [
          ['Buy ready-made when', 'your process is standard. For plain accounting, a known product will be cheaper and safer than anything custom.'],
          ['Build custom when', 'you pay for many seats and use little of it, your process is unusual, or your data is stuck in tools that do not talk to each other.'],
          ['Mix both when', 'your accounts stay in the software your CA uses, and we build the part that runs your operations.'],
        ],
      },
    ],
    steps: [
      ['Watch the process', 'We see how work moves today, including the registers and sheets.'],
      ['Pick module one', 'The part that saves the most time goes first.'],
      ['Design with your team', 'The people who will use it daily approve the screens.'],
      ['Build and move data', 'Old records are cleaned and imported.'],
      ['Run side by side', 'Old and new systems run together until your team is confident.'],
    ],
    projects: ['bakhul-hrm', 'bakhul-hospitality', 'bakhul-education'],
    guides: [
      { href: '/blog/when-a-custom-crm-beats-hubspot-or-zoho', label: 'When a custom CRM makes sense' },
      { href: '/blog/custom-web-application-vs-saas-which-does-your-business-need', label: 'Custom software or SaaS?' },
      { href: '/blog/hotel-management-software-features-that-save-staff-time', label: 'Hotel software features that save time' },
      { href: '/blog/what-a-modern-restaurant-pos-system-should-do-by-2027', label: 'What a restaurant POS should do' },
    ],
    faqs: [
      ['How much does custom software cost in Bhopal?', 'Our custom systems start at ₹1,49,999 for a focused first module. Larger systems are quoted module by module so you can stop or continue after each one.'],
      ['Can you import our Excel data?', 'Yes. We clean the sheets, remove duplicates, import them and check the totals with you before going live.'],
      ['Will it work on phones?', 'Yes. Our systems run in the browser on phones and computers. If your team works offline or in the field, we can add a mobile app.'],
      ['Is our data safe?', 'Access is controlled by role, connections are encrypted and backups run automatically. The hosting account is in your name.'],
      ['What if we stop working with you?', 'You own the code and the database, and we give you the documentation another developer needs to take over.'],
    ],
  },
];

export const getLocalPage = (slug: string) => LOCAL_PAGES.find((p) => p.slug === slug);

/** Local page for a service, used for links from /services/<slug>. */
export const localPagesForService = (serviceSlug: string) => {
  const map: Record<string, string> = {
    'custom-website-development': 'website-development',
    'wordpress-development': 'website-development',
    'platform-development': 'website-development',
    'shopify-development': 'ecommerce-website',
    'app-development': 'mobile-app-development',
    'seo-optimization': 'seo-services',
  };
  return getLocalPage(map[serviceSlug] || '');
};
