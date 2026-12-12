/**
 * Research projects live inside the group files (src/content/groups/*.md). Each gets its own page
 * at /research/projects/<slug>, the slug made from its title, so renaming a project moves its page.
 */
import { getCollection, type CollectionEntry } from 'astro:content';

type Group = CollectionEntry<'groups'>;
export type Project = Group['data']['projects'][number];

/** "Droplet under variable gravity" -> "droplet-under-variable-gravity" */
export const projectSlug = (title: string) =>
  title
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[–—]/g, '-')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-');

export const projectHref = (title: string) => `/research/projects/${projectSlug(title)}`;

/** A tool as written: "ANSYS Fluent", or with a link, "[HISA](https://hisa.gitlab.io/)" */
export function parseTool(t: string) {
  const m = t.trim().match(/^\[(.+?)\]\((https?:\/\/[^)\s]+)\)$/);
  return m ? { name: m[1], href: m[2] } : { name: t.trim(), href: undefined };
}

/**
 * Conference presentations, gathered from the projects: any project whose status reads like
 * "Accepted for (oral) presentation at BSME ICTE 2026" is listed, with the conference taken from
 * the status and the year from it (or this year). Updating a project's status is all it takes.
 */
export async function getConferenceTalks() {
  const all = await getProjects();
  return all
    .map(({ project, group, slug }) => {
      const m = project.status?.match(/accepted for (oral |poster )?presentation (?:at|in) (.+)$/i);
      if (!m) return undefined;
      const venue = m[2].trim().replace(/\.$/, '');
      const year = project.statusDate?.getUTCFullYear() ?? Number(venue.match(/\b(20\d\d)\b/)?.[1] ?? new Date().getFullYear());
      const format = m[1]?.trim().toLowerCase() === 'oral' ? 'Oral presentation' : m[1]?.trim().toLowerCase() === 'poster' ? 'Poster' : 'Presentation';
      // the paper's own title and authors once it has them, else the project's name and team
      const paper = project.paper;
      const authors = paper?.authors.length ? paper.authors : [...project.team, ...(project.supervisor ? [project.supervisor] : [])];
      return { title: paper?.title ?? project.title, project: project.title, authors, paperId: paper?.id, venue, year, date: project.statusDate, format, group, href: projectHref(project.title), slug };
    })
    .filter((t): t is NonNullable<typeof t> => !!t)
    .sort((a, b) => b.year - a.year || a.title.localeCompare(b.title));
}

/** Every project with its group, groups in their order */
export async function getProjects() {
  const groups = (await getCollection('groups')).sort((a, b) => a.data.order - b.data.order);
  return groups.flatMap((group) => group.data.projects.map((project) => ({ project, group, slug: projectSlug(project.title) })));
}
