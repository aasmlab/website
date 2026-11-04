import type { CollectionEntry } from 'astro:content';
import { dateRange } from './site';

type Event = CollectionEntry<'events'>;

/** Open calls, events marked `soon`, and anything whose date has not passed yet. */
export function isUpcoming(e: Event, now = new Date()) {
  const d = e.data;
  return d.open || d.soon || (!!d.date && (d.endDate ?? d.date) >= now);
}

/** The short "when" line for an upcoming event. */
export function whenLabel(e: Event) {
  const d = e.data;
  if (d.open) return 'Open now';
  if (d.soon && !d.date) return 'Coming soon';
  return dateRange(d.date, d.endDate);
}
