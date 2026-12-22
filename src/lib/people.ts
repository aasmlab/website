import { getCollection, type CollectionEntry } from 'astro:content';
import type { ImageMetadata } from 'astro';
import { ordinal } from './ordinal';
import { hasGraduated, studyLabel } from './batches';
import { projectHref } from './projects';

type Person = CollectionEntry<'people'>;

// Portraits in src/content/people/photos, by file name: photos/tanvir-ahasan.jpg belongs to tanvir-ahasan.md
const photoFiles = import.meta.glob<{ default: ImageMetadata }>('../content/people/photos/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}', { eager: true });
const photosById = new Map(Object.entries(photoFiles).map(([path, mod]) => [path.split('/').pop()!.replace(/\.\w+$/, ''), mod.default]));

// Round crops for the profile panel, framed on the face: photos/round/tanvir-ahasan.webp
const roundFiles = import.meta.glob<{ default: ImageMetadata }>('../content/people/photos/round/*.{jpg,jpeg,png,webp}', { eager: true });
const roundById = new Map(Object.entries(roundFiles).map(([path, mod]) => [path.split('/').pop()!.replace(/\.\w+$/, ''), mod.default]));

/** A square crop centred on the face, if one has been made; the profile panel uses it in a circle */
export function roundPhotoOf(p: Person): ImageMetadata | undefined {
  return roundById.get(p.id);
}

/** A person's portrait: the `photo` in their file, or else the photo named after their file. */
export function photoOf(p: Person): ImageMetadata | undefined {
  return p.data.photo ?? photosById.get(p.id);
}

const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/^(md\.?|dr\.?|prof\.?)\s+/, '')
    .replace(/[^a-z\s]/g, '')
    .trim();

/** Match a free-text name (as written in a project team) to a person entry, if there is one. */
export function findPerson(name: string, people: Person[]) {
  const n = norm(name);
  return (
    people.find((p) => norm(p.data.name) === n) ??
    people.find((p) => norm(p.data.name).startsWith(n + ' ') || n.startsWith(norm(p.data.name) + ' '))
  );
}

export const roleLabel: Record<Person['data']['role'], string> = {
  mentor: 'Mentors',
  admin: 'Admins',
};

export { ordinal };

/**
 * Everyone, as the site shows them. Use this instead of getCollection('people'): an admin whose
 * batch has graduated comes back as a mentor (src/lib/batches.ts), worked out at every build so
 * it never goes stale, and without anyone editing their file.
 */
export async function getPeople(filter: (p: Person) => boolean = () => true) {
  return (await getCollection('people'))
    .map((p) => (p.data.role === 'admin' && hasGraduated(p.data.batch) ? { ...p, data: { ...p.data, role: 'mentor' as const } } : p))
    .filter(filter);
}

/**
 * A person's position as shown. Write just "Undergraduate" in a person's file and the year and
 * semester are added and kept current ("Undergraduate, 3rd year, 1st semester"); once their batch
 * graduates it reads "Graduate, Mechanical Engineering, AUST". Anything else is shown as written.
 */
export function positionOf(p: Person) {
  const pos = p.data.position?.trim();
  if (!pos || !/^undergraduate$/i.test(pos)) return pos;
  if (hasGraduated(p.data.batch)) return 'Graduate, Mechanical Engineering, AUST';
  const now = studyLabel(p.data.batch);
  return now ? `Undergraduate, ${now}` : 'Undergraduate';
}

/** Mentors first, then by batch and the `order` field */
export function sortPeople(people: Person[]) {
  return [...people].sort(
    (a, b) =>
      (a.data.role === b.data.role ? 0 : a.data.role === 'mentor' ? -1 : 1) ||
      a.data.batch - b.data.batch ||
      a.data.order - b.data.order ||
      a.data.name.localeCompare(b.data.name),
  );
}

/** The research groups a person belongs to, and the projects that list them by name */
type Group = CollectionEntry<'groups'>;

/** The projects in a group that a person supervises or works on (matched by name) */
function projectsIn(person: Person, people: Person[], g: Group) {
  return g.data.projects
    .map((pr) => ({
      title: pr.title,
      href: projectHref(pr.title),
      group: g.data.title,
      groupId: g.id,
      supervises: !!pr.supervisor && findPerson(pr.supervisor, people)?.id === person.id,
      member: pr.team.some((n) => findPerson(n, people)?.id === person.id),
    }))
    .filter((pr) => pr.supervises || pr.member);
}

/**
 * Whether a person belongs to a group: listed under "Research groups" in their file, or named
 * on any of the group's projects. So adding someone to a project's team on the Research pages
 * is enough to show them in that group everywhere.
 */
export function inGroup(person: Person, g: Group, people: Person[]) {
  return person.data.groups.some((r) => r.id === g.id) || projectsIn(person, people, g).length > 0;
}

/** A person's groups and projects, for their profile and the Mentors and Admins pages */
export function personResearch(person: Person, people: Person[], groups: Group[]) {
  return {
    groups: [...groups]
      .sort((a, b) => a.data.order - b.data.order)
      .filter((g) => inGroup(person, g, people))
      .map((g) => ({ id: g.id, title: g.data.title })),
    projects: groups.flatMap((g) => projectsIn(person, people, g)),
  };
}

export type LinkIcon = 'mail' | 'linkedin' | 'scholar' | 'researchgate' | 'globe';

/** A person's contact and profile links, in a fixed order */
export function personLinks(d: Person['data']) {
  return [
    d.email && { icon: 'mail', href: `mailto:${d.email}`, label: 'Email' },
    d.linkedin && { icon: 'linkedin', href: d.linkedin, label: 'LinkedIn' },
    d.scholar && { icon: 'scholar', href: d.scholar, label: 'Google Scholar' },
    d.researchgate && { icon: 'researchgate', href: d.researchgate, label: 'ResearchGate' },
    d.website && { icon: 'globe', href: d.website, label: 'Website' },
  ].filter(Boolean) as { icon: LinkIcon; href: string; label: string }[];
}

/**
 * The awards in the news (src/content/news, the `award` field) that name a person, newest first.
 * Posting the news is enough to show the award on their card and profile.
 */
export async function getAwards(people: Person[]) {
  const { hasNewsPage } = await import('./news');
  const items = (await getCollection('news')).filter((n) => n.data.award).sort((a, b) => +b.data.date - +a.data.date);
  return (person: Person) =>
    items
      .filter((n) => n.data.people.some((name) => findPerson(name, people)?.id === person.id))
      .map((n) => ({ award: n.data.award!, href: hasNewsPage(n) ? `/news/${n.id}` : n.data.link }));
}

/**
 * Whether a paper's author ("N. F. Ifraj" or a full name) is this member: same surname and first
 * initial. Used to put members in bold in the publication lists and papers on their profiles.
 */
export function isAuthor(author: string, person: Person) {
  const words = (s: string) => s.replace(/^Md\.?\s+/i, '').replace(/\./g, ' ').trim().toLowerCase().split(/\s+/);
  const a = words(author);
  const p = words(person.data.name);
  return a.at(-1) === p.at(-1) && a[0][0] === p[0][0];
}

/** The papers in publications.yaml that a person is an author of, newest first */
export async function getPapers() {
  const when = (p: CollectionEntry<'publications'>) => +(p.data.date ?? new Date(Date.UTC(p.data.year, 0, 1)));
  const pubs = (await getCollection('publications')).sort((a, b) => when(b) - when(a));
  return (person: Person) =>
    pubs
      .filter((p) => p.data.authors.some((a) => isAuthor(a, person)))
      .map((p) => ({ title: p.data.title, venue: p.data.venue, year: p.data.year, href: p.data.doi ? `https://doi.org/${p.data.doi}` : p.data.url }));
}

/** The two team pages under /people */
export const teams = {
  mentors: {
    role: 'mentor',
    title: 'Mentors',
    lead: 'Lecturers, researchers and graduates who supervise projects and guide newer members, several now at universities abroad.',
  },
  admins: {
    role: 'admin',
    title: 'Admins',
    lead: 'Members who run the lab day to day: projects, events, outreach and this website.',
  },
} as const;
