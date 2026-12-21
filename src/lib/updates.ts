/**
 * Latest updates: the lab's newest research output, of any kind, for the top of the Publications
 * page and the home page. Journal articles and other publications come from publications.yaml
 * (their `date`); conference acceptances come from the projects (their `statusDate`).
 *
 * Anything dated in the last three months counts as latest, worked out at every build, so items
 * age out by themselves overnight. If nothing is that recent, the three most recent items are
 * shown instead, labelled "Most recent", so the section never goes empty.
 */
import { getCollection } from 'astro:content';
import { getConferenceTalks } from './projects';

export const WINDOW_MONTHS = 3;

export type Update = {
  kind: string; // "Journal article", "Presented at conference", ...
  title: string;
  venue: string;
  date?: Date; // undefined when only the year is known
  year: number;
  href?: string;
  external: boolean;
  when?: string; // shown in place of the date, e.g. "Open now"
};

export async function getUpdates() {
  const pubs = (await getCollection('publications')).map(
    (p): Update => ({
      kind: p.data.type,
      title: p.data.title,
      venue: p.data.venue,
      date: p.data.date,
      year: p.data.year,
      href: p.data.doi ? `https://doi.org/${p.data.doi}` : p.data.url,
      external: true,
    }),
  );
  const talks = (await getConferenceTalks()).map(
    (t): Update => ({
      kind: t.presented ? 'Presented at conference' : 'Accepted at conference',
      title: t.title,
      venue: `${t.venue}, ${t.format.toLowerCase()}`,
      date: t.date,
      year: t.year,
      href: t.href,
      external: false,
    }),
  );
  // newest first; items with only a year sort as the start of that year
  const when = (u: Update) => +(u.date ?? new Date(Date.UTC(u.year, 0, 1)));
  const all = [...pubs, ...talks].sort((a, b) => when(b) - when(a) || a.title.localeCompare(b.title));

  const since = new Date();
  since.setUTCMonth(since.getUTCMonth() - WINDOW_MONTHS);
  const latest = all.filter((u) => u.date && u.date >= since);
  return latest.length > 0
    ? { items: latest, all, label: 'Latest', recent: true }
    : { items: all.slice(0, 3), all, label: 'Most recent', recent: false };
}

/** "December 2026", or just the year when that is all that is known */
export const updateWhen = (u: Update) =>
  u.date ? u.date.toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' }) : String(u.year);
