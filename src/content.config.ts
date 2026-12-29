import { defineCollection, reference, z } from 'astro:content';
import { glob, file } from 'astro/loaders';

/**
 * Every editable piece of the site lives in src/content.
 * See README.md for a field-by-field guide, and docs/ for the maintainers' handbook.
 *
 * Files are written by hand on GitHub and by the Pages CMS editor, so the rules below forgive
 * the small differences between the two: a blank field counts as left out, links to other
 * entries may be a bare id or a file path, and photo paths may be written several ways.
 */

/** "" and null (a field left blank) count as left out */
const blank = (v: unknown) => (v === '' || v === null ? undefined : v);
const opt = <T extends z.ZodTypeAny>(schema: T) => z.preprocess(blank, schema.optional());
/** a list where blank lines are dropped and a blank list means none */
const list = <T extends z.ZodTypeAny>(item: T) =>
  z.preprocess((v) => (Array.isArray(v) ? v.filter((x) => blank(x) !== undefined) : (blank(v) ?? [])), z.array(item));

/** "src/content/groups/molecular-dynamics.md" or "molecular-dynamics" both mean molecular-dynamics */
const idOf = (v: unknown) => (typeof v === 'string' ? v.replaceAll('\\', '/').split('/').pop()!.replace(/\.mdx?$/, '') : v);
const refs = (collection: 'groups' | 'areas') => list(z.preprocess(idOf, reference(collection)));

/**
 * Photo paths, relative to the content file. "photos/x.jpg", "/photos/x.jpg" and
 * "src/content/people/photos/x.jpg" all become "./photos/x.jpg".
 */
const relPath = (folder: string) => (v: unknown) => {
  if (typeof v !== 'string' || !v.trim()) return undefined;
  const p = v.trim().replaceAll('\\', '/');
  if (/^(https?:)?\/\//.test(p) || p.startsWith('../')) return p;
  const inside = p.split(`src/content/${folder}/`).pop()!.replace(/^\.?\/+/, '');
  return `./${inside}`;
};
const img = (image: () => z.ZodTypeAny, folder: string) => z.preprocess(relPath(folder), image().optional());
const url = () => opt(z.string().url());

const people = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/people' }),
  schema: ({ image }) =>
    z.object({
      name: z.string(),
      // Lab role: sets the People page section and the colour on the AASML tree
      role: z.enum(['mentor', 'admin']),
      batch: z.coerce.number(), // AUST Mechanical Engineering batch; the AASML tree is built from this
      position: opt(z.string()), // e.g. "Lecturer, Mechanical Engineering, AUST"
      current: opt(z.string()), // members abroad: present institution
      country: opt(z.string()),
      photo: img(image, 'people'),
      email: opt(z.string()),
      linkedin: url(),
      scholar: url(),
      researchgate: url(),
      website: url(),
      groups: refs('groups'),
      order: z.preprocess(blank, z.number().default(100)), // within the same batch, lower numbers first
    }),
  // (an admin whose batch has graduated is shown as a mentor: see getPeople in src/lib/people.ts)
});

const groups = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/groups' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      short: z.string(),
      summary: z.string(),
      order: z.number(),
      motif: z.preprocess(blank, z.enum(['flow', 'mesh', 'lattice']).default('flow')),
      // The focus areas this group works in; each area's page lists its groups
      areas: refs('areas'),
      cover: img(image, 'groups'),
      coverCaption: opt(z.string()),
      projects: list(
        z.object({
          title: z.string(),
          summary: z.string(),
          team: list(z.string()),
          supervisor: opt(z.string()),
          image: img(image, 'groups'),
          tools: list(z.string()),
          // where the project stands, e.g. "Validation completed" or "Accepted at BSME ICTE 2026"
          status: opt(z.string()),
          // when the status last changed, e.g. the day an acceptance arrived; feeds the Latest updates
          statusDate: opt(z.coerce.date()),
          // the full description, shown on the project's own page (the summary goes on cards)
          details: opt(z.string()),
          // contours, meshes and other figures for the project's page
          figures: list(z.object({ image: img(image, 'groups'), caption: opt(z.string()) })),
        }),
      ),
    }),
});

const areas = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/areas' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      short: z.string(),
      order: z.number(),
      summary: z.string(),
      // Length scales covered, as powers of ten in metres (used by the scale chart)
      scale: z.object({ from: z.number(), to: z.number() }),
      cover: img(image, 'areas'),
      topics: list(
        z.object({
          title: z.string(),
          text: z.string(),
          image: img(image, 'areas'),
          caption: opt(z.string()),
          source: url(),
        }),
      ),
    }),
});

const events = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/events' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      date: opt(z.coerce.date()), // leave out if the date is not fixed
      endDate: opt(z.coerce.date()),
      open: z.preprocess(blank, z.boolean().default(false)), // true while a call or registration is open
      soon: z.preprocess(blank, z.boolean().default(false)), // true for an upcoming event whose date is not fixed yet
      asciiFlow: z.preprocess(blank, z.boolean().default(false)), // true to show the live ASCII flow on its page
      kind: z.enum(['Webinar', 'Webinar series', 'Workshop', 'Training programme', 'Competition', 'Seminar', 'Talk']),
      summary: z.string(),
      // e.g. "9:30 PM Bangladesh time (4:30 PM Germany)"; shown beside the date
      time: opt(z.string()),
      series: opt(z.string()),
      cover: img(image, 'events'),
      coverAlt: opt(z.string()), // describe the cover image for screen readers
      speakers: list(
        z.object({
          name: z.string(),
          role: z.string(),
          date: opt(z.coerce.date()),
          topic: opt(z.string()),
          photo: img(image, 'events'),
        }),
      ),
      register: url(),
      recording: url(),
      post: url(),
      featured: z.preprocess(blank, z.boolean().default(false)),
      // Set false for events that only appear in the archive list, without their own page
      page: z.preprocess(blank, z.boolean().default(true)),
    }),
});

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      summary: z.string(),
      date: opt(z.coerce.date()),
      author: opt(z.string()),
      authorNote: opt(z.string()), // e.g. "ME 24th batch, AUST"
      topic: z.string(),
      cover: img(image, 'blog'),
      coverAlt: opt(z.string()), // describe the cover image for screen readers
      order: z.preprocess(blank, z.number().default(100)),
    }),
});

const publications = defineCollection({
  loader: file('./src/content/publications.yaml'),
  schema: z.object({
    authors: z.array(z.string()),
    title: z.string(),
    venue: z.string(),
    year: z.number(),
    volume: opt(z.string()),
    issue: opt(z.string()),
    pages: opt(z.string()),
    doi: opt(z.string()),
    url: url(),
    type: z.preprocess(blank, z.enum(['Journal article', 'Conference paper', 'Book chapter', 'Preprint']).default('Journal article')),
    area: opt(z.string()),
    // when it was published (or accepted); recent ones appear in the Latest updates
    date: opt(z.coerce.date()),
  }),
});

const institutions = defineCollection({
  loader: file('./src/content/institutions.yaml'),
  schema: z.object({
    city: z.string(),
    country: z.string(),
    lat: z.number(),
    lng: z.number(),
    label: z.preprocess(blank, z.enum(['ne', 'nw', 'se', 'sw']).default('ne')),
  }),
});

const resources = defineCollection({
  loader: file('./src/content/resources.yaml'),
  schema: z.object({
    title: z.string(),
    text: z.string(),
    href: z.string().url(),
    kind: z.string(), // shown above the title: Video, PDF, Google Drive folder…
    folders: z.array(z.enum(['guides', 'videos', 'higher-study'])).min(1),
  }),
});

/**
 * Calls for applications (e.g. a recruitment): each has its own page at /join/<file name>, and
 * while it is open, a notice at the top of every page. Both close by themselves once the
 * deadline has passed (src/lib/calls.ts).
 */
const calls = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/calls' }),
  schema: ({ image }) =>
    z.object({
    title: z.string(), // "Core Admin Panel recruitment"
    notice: z.string(), // the short line in the notice at the top of every page
    summary: z.string(), // one or two sentences under the title
    deadline: z.coerce.date(), // the last day to apply; the call closes at the end of it, Dhaka time
    form: url(), // the registration form
    poster: img(image, 'calls'), // the poster, shown beside the title (in src/content/calls/img)
    image: opt(z.string()), // picture shown when the page is shared on Facebook or LinkedIn, e.g. /og/admin-panel.jpg (in public/og)
    teams: list(
      z.object({
        name: z.string(),
        text: opt(z.string()),
        tasks: list(z.string()),
      }),
    ),
  }),
});

/**
 * News written by hand, for what has no other home on the site: a member's award, admission or
 * scholarship, or a lab announcement. Publications, conference presentations, events and
 * recruitments join the News page by themselves (src/lib/news.ts).
 */
const news = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/news' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      date: z.coerce.date(),
      // Proud Moment: the "AASML Proud Moment" series, listed under Achievements
      kind: z.preprocess(blank, z.enum(['Proud Moment', 'Achievement', 'Announcement']).default('Announcement')),
      summary: opt(z.string()), // one or two sentences
      link: url(), // optional: a post, article or page with more
      people: list(z.string()), // the members it is about, by name; each is linked to their profile
      award: opt(z.string()), // the award, shown on those members' cards and profiles
      poster: img(image, 'news'), // shown beside the title (in src/content/news/img)
      medal: img(image, 'news'), // Proud Moment: the medal picture, for the band on the home and News pages
      image: opt(z.string()), // picture shown when the page is shared, e.g. /og/name.jpg (in public/og)
      home: z.preprocess(blank, z.boolean().default(true)), // false keeps it off the home page; the News page still has it
    }),
});

export const collections = { people, groups, areas, events, blog, publications, institutions, resources, calls, news };
