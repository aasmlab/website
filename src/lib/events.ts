import type { CollectionEntry } from 'astro:content';
import { dateRange } from './site';

type Event = CollectionEntry<'events'>;

/*
 * Everything time-based about events is worked out here, every time the site is built (on each
 * save and every night), so nobody has to move an event from "upcoming" to "past" by hand.
 */

/**
 * When an event is over: the end of its last day in Dhaka. Dates are stored without a time
 * (midnight UTC), and midnight in Dhaka (UTC+6) is 18:00 UTC, so an evening webinar stays
 * "upcoming", with its Register button, for the whole of its day.
 */
export function endsAt(e: Event) {
  const d = e.data.endDate ?? e.data.date;
  return d ? new Date(+d + 18 * 3600 * 1000) : undefined;
}

/** An open call: `open: true`, closing by itself once its date (if it has one) has passed. */
export function isOpen(e: Event, now = new Date()) {
  const end = endsAt(e);
  return e.data.open && (!end || end > now);
}

/** Announced without a date: `soon: true` counts only until a date is filled in. */
export function isSoon(e: Event) {
  return e.data.soon && !e.data.date;
}

/** Open calls, events still waiting for a date, and anything whose last day has not ended. */
export function isUpcoming(e: Event, now = new Date()) {
  const end = endsAt(e);
  return isOpen(e, now) || isSoon(e) || (!!end && end > now);
}

/** The short "when" line for an upcoming event. */
export function whenLabel(e: Event) {
  if (isOpen(e)) return 'Open now';
  if (isSoon(e)) return 'Coming soon';
  return dateRange(e.data.date, e.data.endDate);
}

/**
 * The event in the home page's large band: one marked `featured` while it is upcoming; else the
 * next dated event; else the most recent past one. So the band never shows a stale "upcoming"
 * event, even if nobody unticks `featured` afterwards.
 */
export function featuredEvent(events: Event[], now = new Date()) {
  const upcoming = events.filter((e) => isUpcoming(e, now));
  const dated = (list: Event[]) => list.filter((e) => e.data.date && !isOpen(e, now));
  return (
    upcoming.find((e) => e.data.featured) ??
    dated(upcoming).sort((a, b) => +a.data.date! - +b.data.date!)[0] ??
    dated(events.filter((e) => !upcoming.includes(e))).sort((a, b) => +b.data.date! - +a.data.date!)[0]
  );
}
