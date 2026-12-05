/**
 * Where each AUST Mechanical Engineering batch is in its degree, worked out from today's date at
 * every build (on each save and every night). Nothing here needs editing as semesters pass.
 *
 * AUST admits one batch per semester (6 months apart) and a batch graduates after 8 semesters.
 * site.batches anchors this: batch 23 graduated in December 2026, so batch 24 graduates six months
 * later, batch 25 six months after that, and so on. Each graduation counts from `graceMonths`
 * after its date, so nobody is moved early if results come out a little late.
 */
import { site } from './site';
import { ordinal } from './ordinal';

const { graduated, on, monthsApart, graceMonths, semesters } = site.batches;
const anchor = new Date(`${on}T00:00:00Z`);

function monthsSinceAnchor(now: Date) {
  return (
    (now.getUTCFullYear() - anchor.getUTCFullYear()) * 12 +
    (now.getUTCMonth() - anchor.getUTCMonth()) +
    (now.getUTCDate() - anchor.getUTCDate()) / 30.44
  );
}

/** The most recent batch to have graduated */
export function lastGraduatedBatch(now = new Date()) {
  const m = monthsSinceAnchor(now);
  return graduated + Math.max(0, Math.floor((m - graceMonths) / monthsApart));
}

export const hasGraduated = (batch: number, now = new Date()) => batch <= lastGraduatedBatch(now);

/** The semester a batch is in, 1 to 8 (outside that range: graduated, or not admitted yet) */
export const semesterOf = (batch: number, now = new Date()) => semesters - (batch - lastGraduatedBatch(now) - 1);

/** "4th year, 2nd semester" for a batch still studying, else undefined */
export function studyLabel(batch: number, now = new Date()) {
  const s = semesterOf(batch, now);
  if (s < 1 || s > semesters) return undefined;
  return `${ordinal(Math.ceil(s / 2))} year, ${ordinal(2 - (s % 2))} semester`;
}
