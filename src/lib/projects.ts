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
 * "Accepted for oral presentation at BSME ICTE 2026" or, once given, "Presented at BSME ICTE 2026
 * (oral presentation)" is listed, with the conference taken from the status and the year from its
 * status date (or the conference name). Updating a project's status is all it takes.
 */
export async function getConferenceTalks() {
  const all = await getProjects();
  const formatOf = (w?: string) => (w?.trim().toLowerCase() === 'oral' ? 'Oral presentation' : w?.trim().toLowerCase() === 'poster' ? 'Poster' : 'Presentation');
  return all
    .map(({ project, group, slug }) => {
      const status = project.status?.trim().replace(/\.$/, '') ?? '';
      const accepted = status.match(/accepted for (oral |poster )?presentation (?:at|in) (.+)$/i);
      const given = status.match(/^presented (?:at|in) (.+?)(?:\s*\((oral|poster)(?: presentation)?\))?$/i);
      if (!accepted && !given) return undefined;
      const venue = (accepted ? accepted[2] : given![1]).trim();
      const format = formatOf(accepted ? accepted[1] : given![2]);
      const year = project.statusDate?.getUTCFullYear() ?? Number(venue.match(/\b(20\d\d)\b/)?.[1] ?? new Date().getFullYear());
      const authors = [...project.team, ...(project.supervisor ? [project.supervisor] : [])];
      return { title: project.title, authors, venue, year, date: project.statusDate, format, presented: !!given, group, href: projectHref(project.title), slug };
    })
    .filter((t): t is NonNullable<typeof t> => !!t)
    .sort((a, b) => b.year - a.year || a.title.localeCompare(b.title));
}

export const STAGES = ['Literature review', 'Validation', 'Simulations', 'Manuscript', 'Conference or journal'] as const;

/**
 * How far a project has come, read from its status in plain words, for the progress bar on its
 * page: `current` is the stage under way (STAGES.length once the last is reached), and `outcome`
 * the conference or journal result. Statuses it cannot place return undefined (no bar shown).
 */
export function projectProgress(status?: string) {
  if (!status) return undefined;
  const s = status.toLowerCase();
  const at = (current: number, outcome?: string) => ({ current, outcome });
  if (/\b(accepted|published|presented)\b/.test(s)) {
    // "Accepted for oral presentation at BSME ICTE 2026" -> "Accepted for oral presentation", "BSME ICTE 2026"
    const m = status.match(/^(.*?)\s+(?:at|in)\s+(.+)$/i);
    return at(STAGES.length, m ? `${m[1]} · ${m[2]}` : status);
  }
  if (/under review|submitted/.test(s)) return at(4, 'Under review');
  if (/manuscript/.test(s)) return at(3);
  if (/case run|research cases|simulation|parametric/.test(s)) return at(2);
  if (/validation (completed|complete|done)/.test(s)) return at(2);
  if (/validation/.test(s)) return at(1);
  if (/literature/.test(s)) return at(0);
  return undefined;
}

/** Every project with its group, groups in their order */
export async function getProjects() {
  const groups = (await getCollection('groups')).sort((a, b) => a.data.order - b.data.order);
  return groups.flatMap((group) => group.data.projects.map((project) => ({ project, group, slug: projectSlug(project.title) })));
}
