/**
 * People we have worked with. Wording confirmed with each person before going live.
 */
export type Testimonial = { name: string; role: string; quote: string };

export const TESTIMONIALS: Testimonial[] = [
  {
    name: 'Pratiksha',
    role: 'CEO, Content Katchup',
    quote: 'The LazyXTech team was easy to work with. They listened, kept me updated and delivered what we discussed. Whenever I needed a change, it was done quickly.',
  },
  {
    name: 'Dr. Anjali Rai',
    role: 'Surgeon, SMH Hospital',
    quote: 'I am not a tech person, and they never made me feel like one. Everything was explained simply and the work was done on time.',
  },
  {
    name: 'Sejal Rathore',
    role: 'CEO, Caran',
    quote: 'Honest people who do good work. They told us clearly what was possible in our budget and stuck to it. Would happily work with them again.',
  },
];
