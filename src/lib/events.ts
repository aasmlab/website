import type { CollectionEntry } from 'astro:content';
import { dateRange } from './site';

type Event = CollectionEntry<'events'>;

/**
 * When an event is over: the end of its last day in Dhaka. Dates are stored without a time
 * (midnight UTC), and midnight in Dhaka (UTC+6) is 18:00 UTC, so an evening webinar stays
 * "upcoming", with its Register button, for the whole of its day.
 */
export function endsAt(e: Event) {
  const d = e.data.endDate ?? e.data.date;
  return d ? new Date(+d + 18 * 3600 * 1000) : undefined;
}

/** Open calls, events marked `soon`, and anything whose last day has not ended yet. */
export function isUpcoming(e: Event, now = new Date()) {
  const d = e.data;
  const end = endsAt(e);
  return d.open || d.soon || (!!end && end > now);
}

/** The short "when" line for an upcoming event. */
export function whenLabel(e: Event) {
  const d = e.data;
  if (d.open) return 'Open now';
  if (d.soon && !d.date) return 'Coming soon';
  return dateRange(d.date, d.endDate);
}
