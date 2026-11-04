/**
 * The Resources folders and what goes in them. Guides, videos and documents come from
 * src/content/resources.yaml; recorded talks come from events with a `recording`; the blog
 * folder holds the posts in src/content/blog.
 */
import { getCollection } from 'astro:content';
import { formatDate } from './site';

export type FolderId = 'blog' | 'guides' | 'videos' | 'higher-study';

export type Folder = {
  id: FolderId;
  title: string;
  /** One line under the title on the folder's page */
  lead: string;
  /** Artwork on the folder's back panel (a recipe in src/lib/folder-art.ts) */
  art: string;
  seed: number;
  /** `light` is milk glass, `dark` is smoked glass */
  tone: 'light' | 'dark';
  /** What the count is of: "8 articles" */
  noun: [string, string];
};

export const folders: Folder[] = [
  {
    id: 'blog',
    title: 'Blog',
    lead: 'Articles by members on the physics and methods behind our work.',
    art: 'canopy',
    seed: 4,
    tone: 'light',
    noun: ['article', 'articles'],
  },
  {
    id: 'guides',
    title: 'Guides & installation',
    lead: 'Step-by-step help for setting up and learning the tools we use, from OpenFOAM to LAMMPS and OVITO.',
    art: 'mist',
    seed: 7,
    tone: 'light',
    noun: ['guide', 'guides'],
  },
  {
    id: 'videos',
    title: 'Videos',
    lead: 'Recordings of our talks and webinars, and video walkthroughs of simulation software.',
    art: 'nightfall',
    seed: 11,
    tone: 'dark',
    noun: ['video', 'videos'],
  },
  {
    id: 'higher-study',
    title: 'Higher study',
    lead: 'Material for students applying to graduate school abroad, shared by our speakers and alumni.',
    art: 'parchment',
    seed: 3,
    tone: 'light',
    noun: ['item', 'items'],
  },
];

export type Item = {
  title: string;
  text: string;
  href: string;
  kind: string;
  external: boolean;
  /** A line under the title: speakers and date, or author and date */
  byline?: string;
  date?: Date;
  video?: boolean;
};

// Recorded talks about graduate study also go in the Higher study folder
const higherStudyTalk = /higher stud|graduate|roadmap|profile/i;

export async function folderItems(id: FolderId): Promise<Item[]> {
  if (id === 'blog') {
    const posts = (await getCollection('blog')).sort((a, b) => a.data.order - b.data.order);
    return posts.map((p) => ({
      title: p.data.title,
      text: p.data.summary,
      href: `/blog/${p.id}`,
      kind: p.data.topic,
      external: false,
      byline: [p.data.author, p.data.date && formatDate(p.data.date)].filter(Boolean).join(', ') || undefined,
      date: p.data.date,
    }));
  }
  const listed = (await getCollection('resources'))
    .filter((r) => r.data.folders.includes(id))
    .map((r) => ({
      title: r.data.title,
      text: r.data.text,
      href: r.data.href,
      kind: r.data.kind,
      external: true,
      video: /video/i.test(r.data.kind),
    }));
  const talks = (await getCollection('events', (e) => !!e.data.recording))
    .filter((e) => id === 'videos' || (id === 'higher-study' && higherStudyTalk.test(e.data.title)))
    .sort((a, b) => +(b.data.date ?? 0) - +(a.data.date ?? 0))
    .map((e) => ({
      title: e.data.title,
      text: e.data.summary,
      href: e.data.recording!,
      kind: `Recorded ${e.data.kind.toLowerCase()}`,
      external: true,
      byline: [e.data.speakers.map((s) => s.name).join(', '), e.data.date && formatDate(e.data.date)].filter(Boolean).join(', '),
      date: e.data.date,
      video: true,
    }));
  return id === 'videos' ? [...talks, ...listed] : [...listed, ...talks];
}
