/** Real LazyXTech projects. Keep claims factual: no invented numbers or client names. */
export type CaseStudy = {
  slug: string;
  name: string;
  type: string;
  summary: string;
  problem: string;
  solution: string;
  features: string[];
  industry: string;
  /** Name of the AI image in public/images/gen (optional). */
  image?: string;
};

export const CASE_STUDIES: CaseStudy[] = [
  {
    slug: 'hrm-crm-platform',
    image: 'case-hrm-crm',
    name: 'HRM + CRM Platform',
    type: 'Custom web application',
    industry: 'Service businesses and agencies',
    summary: 'One system to manage clients, projects and the team, instead of spreadsheets and WhatsApp groups.',
    problem:
      'Client details, project progress and team work were spread across spreadsheets, chats and notebooks. Follow-ups were missed and nobody had one clear view of which client or project needed attention.',
    solution:
      'We built a combined HRM and CRM web application. Client records, project tracking and team management now live in one place, so the owner and the team can see status, tasks and follow-ups at a glance.',
    features: [
      'Client management with contact details, history and follow-ups',
      'Project management with tasks, status and deadlines',
      'Team and employee management (HRM)',
      'Role-based access for owners and staff',
      'Simple dashboard view of clients and projects',
    ],
  },
  {
    slug: 'hotel-management-system',
    image: 'case-hotel',
    name: 'Hotel Management System',
    type: 'Digital solution for hotels',
    industry: 'Hospitality',
    summary: 'A digital system that replaces paper registers for day-to-day hotel operations.',
    problem:
      'Day-to-day hotel work such as room status, bookings and guest records was handled manually, which made it slow to check availability and easy to make mistakes.',
    solution:
      'We built a hotel management system that brings rooms, bookings and guests into one digital dashboard, so front-desk and management work from the same up-to-date information.',
    features: [
      'Room and availability management',
      'Booking and check-in / check-out flow',
      'Guest records',
      'Billing support',
      'Owner dashboard for daily operations',
    ],
  },
  {
    slug: 'uprestro-restaurant-pos',
    image: 'case-uprestro',
    name: 'UpRestro',
    type: 'Restaurant POS system',
    industry: 'Restaurants and cafes',
    summary: 'A point-of-sale system for restaurants to take orders and bill faster.',
    problem:
      'Restaurants needed a simple way to take orders, manage tables and generate bills without slow manual work at the counter.',
    solution:
      'We built UpRestro, a restaurant POS that handles orders and billing from one screen, designed to be quick to use during busy hours.',
    features: [
      'Order taking and table management',
      'Menu management',
      'Fast billing',
      'Sales overview for the owner',
    ],
  },
];
