/** Lab-wide details used across the site. Edit here to change them everywhere. */
export const site = {
  name: 'AUST Applied Simulation and Modeling Lab',
  short: 'AASML',
  tagline: 'Computational modeling from the continuum to the atom',
  description:
    'AASML is the computational modeling lab of the Mechanical Engineering program at Ahsanullah University of Science and Technology, Dhaka: CFD, heat transfer, FEA and molecular dynamics research, workshops and mentorship.',
  university: 'Ahsanullah University of Science and Technology',
  universityUrl: 'https://www.aust.edu/',
  department: 'Mechanical Engineering Program',
  address: ['141–142 Love Road, Tejgaon Industrial Area', 'Dhaka 1208, Bangladesh'],
  location: { lat: 23.7639, lng: 90.4066 }, // AUST campus, origin of the map routes
  email: 'aasmlab@gmail.com',
  // Applications come by email (see /join#apply): every "Apply" button leads there
  applyHref: '/join#apply',
  // AUST Mechanical Engineering batches: one admitted each semester, graduating after 8. From this
  // anchor the site works out, by date, each undergraduate's year and semester, and moves admins
  // to the Mentors section once their batch graduates (src/lib/batches.ts). Leave it as it is
  // unless the university's calendar shifts.
  batches: { graduated: 23, on: '2026-12-01', monthsApart: 6, graceMonths: 0.5, semesters: 8 },
  ongoingProjects: 15, // the Research page dial shows this or the number of projects in the group files, whichever is higher
  social: [
    { name: 'Facebook', icon: 'facebook', url: 'https://www.facebook.com/aasmlab' },
    { name: 'LinkedIn', icon: 'linkedin', url: 'https://www.linkedin.com/company/aasmlab' },
    { name: 'YouTube', icon: 'youtube', url: 'https://www.youtube.com/@aasmlab' },
    { name: 'X', icon: 'x', url: 'https://x.com/aasmlab' },
  ],
} as const;

/** An email to the lab with an application outline filled in, for the "Email your application" button */
export const applicationMailto = () => {
  const subject = 'Application to AASML: [your name], [program and batch]';
  const body = [
    'Dear AASML team,',
    '',
    'About me: [name, program, batch or year, institution]',
    '',
    'My purpose: [joining a research group or project (which one), learning computational methods, a thesis, or a collaboration]',
    '',
    'Interests and experience: [research interests, relevant courses, software you have used, past projects]',
    '',
    'My CV is attached.',
    '',
    'Best regards,',
    '[name]',
  ].join('\n');
  return `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
};

export const nav = [
  { label: 'Research', href: '/research' },
  { label: 'People', href: '/people' },
  { label: 'Publications', href: '/publications' },
  { label: 'News', href: '/news' },
  { label: 'Events', href: '/events' },
  { label: 'Resources', href: '/resources' },
  { label: 'About', href: '/about' },
] as const;

export function formatDate(d: Date, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' }) {
  return d.toLocaleDateString('en-GB', { timeZone: 'Asia/Dhaka', ...opts });
}

export function dateRange(a?: Date, b?: Date) {
  if (!a) return 'Date to be announced';
  if (!b || +a === +b) return formatDate(a);
  const sameMonth = a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear();
  if (sameMonth) return `${a.getDate()}–${formatDate(b)}`;
  return `${formatDate(a, { day: 'numeric', month: 'long' })} – ${formatDate(b)}`;
}

export function initials(name: string) {
  return name
    .replace(/^(Md\.?|Dr\.?|Prof\.?)\s+/i, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();
}
