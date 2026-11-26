/**
 * Content checks, run once per build (from the home page).
 *
 * The content rules in src/content.config.ts stop the build when a file is wrong (a missing name,
 * a misspelled role, a photo that does not exist). These checks catch the mistakes that would not
 * break the site but would quietly make it look wrong, and say in plain words how to fix them.
 * In the GitHub build they appear as yellow warnings on the run's summary page.
 */
import { getCollection } from 'astro:content';
import { findPerson } from './people';
import { endsAt } from './events';

const photoFiles = import.meta.glob('../content/people/photos/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}');

function warn(file: string, message: string) {
  if (process.env.GITHUB_ACTIONS) console.log(`::warning file=${file},title=Content check::${message}`);
  else console.warn(`\x1b[33m[content check]\x1b[0m ${file}: ${message}`);
}

let done: Promise<void> | undefined;

export function checkContent() {
  return (done ??= run());
}

async function run() {
  const people = await getCollection('people');
  const institutions = await getCollection('institutions');
  const groups = await getCollection('groups');
  const events = await getCollection('events');
  const now = new Date();

  for (const p of people) {
    const file = `src/content/people/${p.id}.md`;
    const { current } = p.data;
    if (current && !institutions.some((i) => i.id === current)) {
      warn(
        file,
        `"current: ${current}" is not in src/content/institutions.yaml, so ${p.data.name} is listed under the map but has no marker on it. ` +
          `Add an entry with "id: ${current}" there (copy one and change it), or fix the spelling to match an existing id.`,
      );
    }
    const twin = people.find((q) => q !== p && q.data.name.trim().toLowerCase() === p.data.name.trim().toLowerCase());
    if (twin && p.id < twin.id) warn(file, `${p.data.name} has two files (${p.id}.md and ${twin.id}.md). Delete one of them.`);
  }

  // A misspelled group or area would silently link to nothing, so these stop the build
  const areas = await getCollection('areas');
  const problems: string[] = [];
  const known = (list: { id: string }[]) => list.map((x) => x.id).join(', ');
  for (const p of people) {
    for (const g of p.data.groups) {
      if (!groups.some((x) => x.id === g.id)) problems.push(`src/content/people/${p.id}.md: there is no research group "${g.id}". Use one of: ${known(groups)}.`);
    }
  }
  for (const g of groups) {
    for (const a of g.data.areas) {
      if (!areas.some((x) => x.id === a.id)) problems.push(`src/content/groups/${g.id}.md: there is no focus area "${a.id}". Use one of: ${known(areas)}.`);
    }
  }
  if (problems.length) {
    if (process.env.GITHUB_ACTIONS) problems.forEach((m) => console.log(`::error title=Content check::${m}`));
    throw new Error(`Content check failed:\n- ${problems.join('\n- ')}`);
  }

  const ids = new Set(people.map((p) => p.id));
  for (const path of Object.keys(photoFiles)) {
    const name = path.split('/').pop()!;
    const id = name.replace(/\.\w+$/, '');
    if (!id.startsWith('_') && !ids.has(id)) {
      warn(
        `src/content/people/photos/${name}`,
        `This photo is named after no one: there is no src/content/people/${id}.md. Rename it to match the person's file name exactly.`,
      );
    }
  }

  for (const g of groups) {
    const file = `src/content/groups/${g.id}.md`;
    // team members are often students without a People entry, so only supervisors are checked
    for (const pr of g.data.projects) {
      if (pr.supervisor && !findPerson(pr.supervisor, people)) {
        warn(
          file,
          `The supervisor of "${pr.title}", "${pr.supervisor}", matches no one on the People page, so the name has no link. Write it as it is in their people file.`,
        );
      }
    }
  }

  for (const e of events) {
    const file = `src/content/events/${e.id}.md`;
    const { soon, open } = e.data;
    const end = endsAt(e);
    if (soon && end && end < now) warn(file, `"${e.data.title}" still says "soon: true", but its date has passed. Remove the soon line.`);
    if (open && end && end < now) warn(file, `"${e.data.title}" is marked "open: true" (registration open), but its date has passed. Remove the open line.`);
  }
}
