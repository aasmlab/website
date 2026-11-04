import type { CollectionEntry } from 'astro:content';
import type { ImageMetadata } from 'astro';

type Person = CollectionEntry<'people'>;

// Portraits in src/content/people/photos, by file name: photos/tanvir-ahasan.jpg belongs to tanvir-ahasan.md
const photoFiles = import.meta.glob<{ default: ImageMetadata }>('../content/people/photos/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}', { eager: true });
const photosById = new Map(Object.entries(photoFiles).map(([path, mod]) => [path.split('/').pop()!.replace(/\.\w+$/, ''), mod.default]));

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

export const ordinal = (n: number) => {
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
};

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
export function personResearch(person: Person, people: Person[], groups: CollectionEntry<'groups'>[]) {
  return {
    groups: person.data.groups
      .map((g) => groups.find((x) => x.id === g.id))
      .filter((g): g is CollectionEntry<'groups'> => !!g)
      .map((g) => ({ id: g.id, title: g.data.title })),
    projects: groups.flatMap((g) =>
      g.data.projects
        .map((pr) => ({
          title: pr.title,
          group: g.data.title,
          groupId: g.id,
          supervises: !!pr.supervisor && findPerson(pr.supervisor, people)?.id === person.id,
          member: pr.team.some((n) => findPerson(n, people)?.id === person.id),
        }))
        .filter((pr) => pr.supervises || pr.member),
    ),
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
