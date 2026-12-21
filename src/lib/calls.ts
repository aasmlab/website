import { getCollection, type CollectionEntry } from 'astro:content';
import { formatDate } from './site';

type Call = CollectionEntry<'calls'>;

/*
 * Calls for applications open and close by date, worked out on every build (each save and every
 * night at midnight in Dhaka), so the notice and the Apply button go away by themselves.
 */

/** The end of the deadline day in Dhaka (dates are stored as midnight UTC; Dhaka is UTC+6). */
export const closesAt = (c: Call) => new Date(+c.data.deadline + 18 * 3600 * 1000);

export const isOpenCall = (c: Call, now = new Date()) => closesAt(c) > now;

/** "Monday, 28 December 2026" */
export const deadlineLabel = (c: Call) =>
  formatDate(c.data.deadline, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

export const callHref = (c: Call) => `/join/${c.id}`;

/** Open calls, the one closing soonest first */
export async function getOpenCalls() {
  const calls = await getCollection('calls', (c) => isOpenCall(c));
  return calls.sort((a, b) => +a.data.deadline - +b.data.deadline);
}
