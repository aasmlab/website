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

/** Every project with its group, groups in their order */
export async function getProjects() {
  const groups = (await getCollection('groups')).sort((a, b) => a.data.order - b.data.order);
  return groups.flatMap((group) => group.data.projects.map((project) => ({ project, group, slug: projectSlug(project.title) })));
}
