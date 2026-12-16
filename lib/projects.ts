/**
 * Live projects we have built. Keep it factual: what it is, who uses it, what it does.
 * Screenshots live in public/images/projects/<slug>.png (taken from the live site).
 */
export type Project = {
  slug: string;
  name: string;
  type: string;
  url: string;
  /** The problem it solves, in one plain line. */
  problem: string;
  features: string[];
  tech: string[];
};

export const PROJECTS: Project[] = [
  {
    slug: 'bakhul-education',
    name: 'Bakhul Education',
    type: 'Education platform',
    url: 'https://education.bakhultech.com',
    problem: 'Students, courses and day-to-day institute work were spread across registers and chats. Now it all sits in one place.',
    features: ['Student and course records', 'Simple admin dashboard', 'Works well on phones'],
    tech: ['Next.js', 'React', 'Node.js'],
  },
  {
    slug: 'bakhul-hrm',
    name: 'Bakhul HRM',
    type: 'HR and employee management',
    url: 'https://hrm.bakhultech.com',
    problem: 'Employees, attendance and payroll were being handled on spreadsheets. We built one HR dashboard where all of it lives.',
    features: ['Employee records and roles', 'Attendance, payroll and performance tracking', 'Secure login for HR and staff'],
    tech: ['Next.js', 'React', 'Node.js'],
  },
  {
    slug: 'bakhul-hospitality',
    name: 'Bakhul Hospitality',
    type: 'Hotel management software',
    url: 'https://hospitality.bakhultech.com',
    problem: 'Hotels were juggling bookings, billing and the front desk across different tools and registers. This puts it all on one cloud dashboard.',
    features: ['Bookings and front desk in one place', 'Billing and guest folios', 'Staff, reports and OTA channel management'],
    tech: ['Next.js', 'React', 'Node.js'],
  },
  {
    slug: 'neuroexperts-group',
    name: 'NeuroExperts Group',
    type: 'Website for a US medical firm',
    url: 'https://neuroexpertsgroup.com',
    problem: 'A team of medical expert witnesses needed a site that feels serious and trustworthy, and makes it easy for lawyers to request a consultation.',
    features: ['Service pages for each medical specialty', 'Expert profiles and blog', 'Consultation requests and live chat'],
    tech: ['Next.js', 'Tailwind CSS'],
  },
];

export const projectHost = (url: string) => url.replace(/^https?:\/\//, '').replace(/\/$/, '');
