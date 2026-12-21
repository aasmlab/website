/**
 * The News page and "Latest from the lab" on the home page: everything new at the lab in one
 * list, gathered on every build (each save and every night) from where it already lives:
 *
 *   publications.yaml (papers with a date) · project statuses (conference presentations) ·
 *   events · recruitments (src/content/calls) · news written by hand (src/content/news)
 *
 * Open recruitments and upcoming events are "happening now"; everything else is listed newest
 * first and stays in the archive.
 */
import { getCollection } from 'astro:content';
import { getUpdates, type Update } from './updates';
import { isSoon, isUpcoming } from './events';
import { isOpenCall, deadlineLabel, callHref } from './calls';
import { dateRange } from './site';

export const TOPICS = ['Publications', 'Conferences', 'Events', 'Recruitment', 'Achievements', 'Announcements'] as const;
export type Topic = (typeof TOPICS)[number];
export type NewsItem = Update & { topic: Topic };

const yearOf = (d?: Date) => (d ?? new Date()).getUTCFullYear();

export async function getNews() {
  const { all: output } = await getUpdates();
  const research: NewsItem[] = output
    .filter((u) => u.date) // papers known only by year are on the Publications page, not news
    .map((u) => ({ ...u, topic: /conference/i.test(u.kind) ? 'Conferences' : 'Publications' }));

  const now: NewsItem[] = [];
  const past: NewsItem[] = [...research];

  for (const e of await getCollection('events')) {
    const d = e.data;
    if (!d.date && !isSoon(e) && !d.open) continue;
    const item: NewsItem = {
      topic: 'Events',
      kind: isUpcoming(e) ? `Upcoming ${d.kind.toLowerCase()}` : d.kind,
      title: d.title,
      venue: isSoon(e) ? 'Date to be announced' : dateRange(d.date, d.endDate),
      date: d.date,
      year: yearOf(d.date),
      href: d.page ? `/events/${e.id}` : undefined,
      external: false,
      when: isUpcoming(e) ? (d.open ? 'Open now' : 'Upcoming') : undefined,
    };
    (isUpcoming(e) ? now : past).push(item);
  }

  for (const c of await getCollection('calls')) {
    const open = isOpenCall(c);
    const item: NewsItem = {
      topic: 'Recruitment',
      kind: open ? 'Now recruiting' : 'Recruitment',
      title: c.data.title,
      venue: open ? `Apply by ${deadlineLabel(c)}` : `Applications closed on ${deadlineLabel(c)}`,
      date: c.data.deadline,
      year: yearOf(c.data.deadline),
      href: callHref(c),
      external: false,
      when: open ? 'Open now' : undefined,
    };
    (open ? now : past).push(item);
  }

  for (const n of await getCollection('news')) {
    past.push({
      topic: n.data.kind === 'Achievement' ? 'Achievements' : 'Announcements',
      kind: n.data.kind,
      title: n.data.title,
      venue: n.data.summary ?? '',
      date: n.data.date,
      year: yearOf(n.data.date),
      href: n.data.link,
      external: !!n.data.link,
    });
  }

  const when = (u: NewsItem) => +(u.date ?? new Date(Date.UTC(u.year, 0, 1)));
  // happening now: recruitments first, then events soonest first (undated ones last)
  now.sort((a, b) => (a.topic === 'Recruitment' ? -1 : 0) - (b.topic === 'Recruitment' ? -1 : 0) || (a.date ? +a.date : Infinity) - (b.date ? +b.date : Infinity));
  past.sort((a, b) => when(b) - when(a) || a.title.localeCompare(b.title));
  // the home page: open recruitments, then the newest news (upcoming events have their own band there)
  return { now, past, latest: [...now.filter((n) => n.topic === 'Recruitment'), ...past] };
}

/** "14 Dec 2026" ("Dec 2026" for conferences), or the year when that is all that is known */
export const newsWhen = (u: NewsItem) =>
  !u.date
    ? String(u.year)
    : u.date.toLocaleDateString('en-GB', {
        // a project's status date marks only the month of the conference
        ...(u.topic === 'Conferences' ? {} : { day: 'numeric' }),
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC',
      });
