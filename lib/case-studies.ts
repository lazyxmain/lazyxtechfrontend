/**
 * Real LazyXTech projects. Keep claims factual: no invented numbers, client names or quotes.
 * Written in plain, first-person language on purpose: this is how we would explain the work on a call.
 */
export type CaseStudy = {
  slug: string;
  name: string;
  type: string;
  industry: string;
  /** One line for cards. */
  summary: string;
  /** Short punchy line under the title on the detail page. */
  tagline: string;
  /** Name of the illustration in public/images/art. */
  image?: string;
  /** Quick facts shown in the side panel. */
  facts: { label: string; value: string }[];
  /** "Before" story, a few short paragraphs. */
  challenge: string[];
  /** What the people using it needed, in their words. */
  needs: string[];
  /** How we approached it, step by step. */
  approach: { title: string; body: string }[];
  /** Main parts of the product. */
  modules: { title: string; body: string }[];
  /** What changed day to day (qualitative, no made-up metrics). */
  outcome: string[];
  /** Honest notes we would pass on to anyone building something similar. */
  learnings: string[];
  /** Kept for cards and schema. */
  problem: string;
  solution: string;
  features: string[];
};

export const CASE_STUDIES: CaseStudy[] = [
  {
    slug: 'hrm-crm-platform',
    image: 'case-hrm-crm',
    name: 'HRM + CRM Platform',
    type: 'Custom web application',
    industry: 'Service businesses and agencies',
    summary: 'One place to run clients, projects and the team, instead of spreadsheets and WhatsApp groups.',
    tagline: 'From "who is handling this client?" to one screen that answers it.',
    facts: [
      { label: 'Type', value: 'Custom web app' },
      { label: 'Built for', value: 'Owners, managers and staff' },
      { label: 'Covers', value: 'Clients, projects, HR' },
      { label: 'Access', value: 'Role-based, on any device' },
    ],
    challenge: [
      'Like a lot of growing service businesses, the team ran on a mix of spreadsheets, notebooks and WhatsApp groups. It worked when there were a handful of clients. As the business grew, it stopped working.',
      'Client details lived in one sheet, project updates in a chat, and leave or attendance somewhere else. Follow-ups slipped because nobody owned the reminder. When the owner wanted to know where a project stood, the answer was usually "let me check and get back to you".',
      'They did not want a heavy enterprise tool with fifty settings. They wanted something that fit the way they already worked, only organised.',
    ],
    needs: [
      'See every client, their history and the next follow-up in one place',
      'Know which projects are on track and which are stuck, without asking around',
      'Manage the team (people, roles and HR records) in the same system',
      'Give staff access to only what they need',
    ],
    approach: [
      { title: 'Sat with the team first', body: 'Before designing anything, we went through how a client actually moves from first call to delivered project, and where things were getting lost.' },
      { title: 'Kept the first version small', body: 'We focused on the three things that hurt most: client records, project status and team management. Everything else could wait.' },
      { title: 'Designed for daily use', body: 'Simple lists, clear status labels and a dashboard the owner can read in a minute. If it takes training to use, people go back to WhatsApp.' },
      { title: 'Built, tested, refined', body: 'We shipped it in stages, collected feedback from the people using it every day, and adjusted the screens around their real habits.' },
    ],
    modules: [
      { title: 'Client management (CRM)', body: 'Contact details, notes, history and follow-ups for every client, so nothing depends on one person remembering.' },
      { title: 'Project management', body: 'Projects with tasks, owners, status and deadlines. Anyone can see what is moving and what is blocked.' },
      { title: 'Team and HR (HRM)', body: 'Employee records and team structure in the same system as the work they do.' },
      { title: 'Roles and permissions', body: 'Owners see everything; staff see what they are responsible for.' },
      { title: 'Owner dashboard', body: 'A single overview of clients, active projects and pending follow-ups.' },
    ],
    outcome: [
      'Client and project information now lives in one system instead of five places.',
      'The owner can check status without calling or messaging the team.',
      'Follow-ups have an owner and a date, so they stop falling through the cracks.',
      'New team members get up to speed faster because the history is all there.',
    ],
    learnings: [
      'Start with the workflow, not the feature list. The best screen is the one that matches how people already think.',
      'A small first version that people actually use beats a big one they avoid.',
      'Combining CRM and HRM only works if permissions are clear from day one.',
    ],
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
    summary: 'A digital front desk that replaces paper registers for rooms, bookings and guests.',
    tagline: 'The front desk stops flipping through registers and starts looking at one screen.',
    facts: [
      { label: 'Type', value: 'Hotel operations software' },
      { label: 'Built for', value: 'Front desk and management' },
      { label: 'Covers', value: 'Rooms, bookings, guests, billing' },
      { label: 'Access', value: 'Desktop and mobile browser' },
    ],
    challenge: [
      'Running a hotel day to day is a lot of small, time-sensitive questions. Is room 204 free tonight? Has this guest checked out? What do we bill for the extra night?',
      'Most of this was being handled on paper and in people\'s heads. Checking availability meant going through the register. Mistakes were easy to make and hard to spot, especially at shift changes.',
      'Management also had no quick way to see the day at a glance without asking the front desk.',
    ],
    needs: [
      'Check room availability in seconds, not minutes',
      'Handle bookings, check-in and check-out without double entries',
      'Keep guest records in one place',
      'Give management a daily view without disturbing the front desk',
    ],
    approach: [
      { title: 'Mapped a full day at the desk', body: 'We walked through a normal day and a busy day: walk-ins, advance bookings, early check-outs and room changes.' },
      { title: 'Made room status the centre', body: 'Everything starts from the room board, because that is the question asked most often.' },
      { title: 'Cut down typing', body: 'Guest and booking details are entered once and reused for check-in, stay and billing.' },
      { title: 'Rolled out with the staff', body: 'We refined labels and flows with the people at the desk, so the system feels familiar from day one.' },
    ],
    modules: [
      { title: 'Room and availability board', body: 'Live status of every room: free, booked, occupied or being cleaned.' },
      { title: 'Bookings and check-in / check-out', body: 'Create a booking, check a guest in and out, and keep the room board updated automatically.' },
      { title: 'Guest records', body: 'Guest details and stay history, ready the next time they visit.' },
      { title: 'Billing support', body: 'Stay details flow into billing, so the front desk is not recalculating by hand.' },
      { title: 'Owner dashboard', body: 'Occupancy and the day\'s activity in one view for management.' },
    ],
    outcome: [
      'Availability is checked on screen instead of in a register.',
      'Bookings, guests and billing are connected, so the same details are not written three times.',
      'Shift handovers are smoother because the status is in the system, not in someone\'s memory.',
      'Management can see the day without interrupting the front desk.',
    ],
    learnings: [
      'For hotels, speed at the desk matters more than features. Every extra click shows up as a waiting guest.',
      'Room status is the heart of the system; get that right and the rest falls into place.',
      'Involving front-desk staff early makes adoption far easier than any training session.',
    ],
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
    summary: 'A restaurant point-of-sale built for busy service: orders, tables and billing on one screen.',
    tagline: 'Built for the 8 PM rush, not for a quiet demo.',
    facts: [
      { label: 'Type', value: 'Point of sale (POS)' },
      { label: 'Built for', value: 'Restaurants and cafes' },
      { label: 'Covers', value: 'Orders, tables, menu, billing' },
      { label: 'Focus', value: 'Speed at the counter' },
    ],
    challenge: [
      'In a restaurant, the counter is where small delays turn into long queues. Writing orders by hand, matching them to tables and adding up bills takes time, and mistakes cost money.',
      'Many POS tools on the market are either too complicated for a small team or too limited once the restaurant grows. Owners told us they wanted something quick to learn and quick to use during peak hours.',
    ],
    needs: [
      'Take an order and send it on in a few taps',
      'Know which table has what, at any moment',
      'Change the menu and prices without calling a developer',
      'Generate a correct bill fast, even on a busy night',
      'Give the owner a simple view of sales',
    ],
    approach: [
      { title: 'Designed around peak hours', body: 'We designed every screen for the busiest moment of the night: big buttons, few steps, no hunting through menus.' },
      { title: 'Tables first', body: 'The main view is the floor: which tables are free, which are ordering and which are waiting for the bill.' },
      { title: 'Owner control', body: 'Menu items, categories and prices are managed by the restaurant itself.' },
      { title: 'Kept it light', body: 'UpRestro runs in the browser, so it works on the devices a restaurant already has.' },
    ],
    modules: [
      { title: 'Order taking', body: 'Add items to a table\'s order in a few taps, with notes for the kitchen.' },
      { title: 'Table management', body: 'See every table\'s status and move between them quickly.' },
      { title: 'Menu management', body: 'Add, edit or hide items and update prices whenever needed.' },
      { title: 'Fast billing', body: 'Turn an order into a bill instantly, without manual totals.' },
      { title: 'Sales overview', body: 'A simple summary for the owner at the end of the day.' },
    ],
    outcome: [
      'Orders and bills come from the same screen, so totals are not added up by hand.',
      'Staff can see table status at a glance during busy service.',
      'Owners update their own menu and prices.',
      'The day\'s sales are visible without collecting paper slips.',
    ],
    learnings: [
      'Test a POS during a real rush, not in an empty restaurant. That is where the design either works or it does not.',
      'Fewer taps beats more features for counter staff.',
      'Owners want control over the menu; making that self-service saves everyone time.',
    ],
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

export const getCaseStudy = (slug: string) => CASE_STUDIES.find((c) => c.slug === slug) ?? null;
