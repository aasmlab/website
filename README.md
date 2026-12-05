# AASML website

The website of the AUST Applied Simulation and Modeling Lab, built with [Astro](https://astro.build).
It compiles to plain static HTML, CSS and a little JavaScript, so it is fast, cheap to host and has
nothing on a server that can break.

You do not need to know Astro to keep the site up to date. **Almost every change is an edit to a
text file in `src/content/`**, and most can be made through forms in
[Pages CMS](https://app.pagescms.org) (sign in with GitHub).

**New to this? Read the handbook first:
[`docs/handbook/aasml-website-handbook.pdf`](docs/handbook/aasml-website-handbook.pdf).** It
walks through every common task step by step. This README is the short technical summary.

Every save to the `main` branch rebuilds and publishes the site through GitHub Actions
(`.github/workflows/deploy.yml`), and it also rebuilds every night so past events move to
"past" by themselves. A failed build publishes nothing; the live site stays as it was.

---

## 1. Run it on your computer

You need [Node.js](https://nodejs.org) version 20 or newer.

```bash
npm install          # once, after downloading the project
npm run dev          # live preview at http://localhost:4321, refreshes as you save
npm run build        # builds the finished site into the dist/ folder
npm run preview      # serves dist/ so you can check the build
```

If `npm run build` fails, it prints the file and field that is wrong (for example a misspelled
category or a missing photo). Fix that and build again.

---

## 2. Where the content lives

| What | Where | One file per… |
|---|---|---|
| People | `src/content/people/*.md` | person |
| Research groups and their projects | `src/content/groups/*.md` | group |
| Research focus areas | `src/content/areas/*.md` | area |
| Events | `src/content/events/*.md` | event |
| Blog posts | `src/content/blog/*.md` | post |
| Publications | `src/content/publications.yaml` | (one list) |
| Gallery photos | `src/assets/gallery/` | photo |
| Home hero video | `public/media/hero-density.*` | (see `public/media/README.txt`) |
| Lab email, address, social links, apply form | `src/lib/site.ts` | (one file) |
| Resource guides, videos, documents | `src/content/resources.yaml` | (one list) |
| Where members abroad are, for the map | `src/content/institutions.yaml` | (one list) |
| Pages CMS forms | `.pages.yml` | (add a field here when you add one to `src/content.config.ts`) |

Each `.md` file starts with a block between `---` lines (the *frontmatter*). That block holds the
structured fields. Anything below it is ordinary text in [Markdown](https://www.markdownguide.org/basic-syntax/).

The file name becomes the web address: `src/content/events/my-workshop.md` is published at
`/events/my-workshop`. Use lowercase words joined by dashes.

### Add a person

Create `src/content/people/firstname-lastname.md`:

```yaml
---
name: "Jane Rahman"
role: admin                  # mentor | admin
batch: 29                    # AUST Mechanical Engineering batch (required)
position: "Lecturer, Mechanical Engineering, AUST"   # optional
current: "University name"   # optional; for members now studying or working abroad
country: "USA"               # optional, with current
photo: "./photos/jane-rahman.jpg"   # optional: photos/jane-rahman.jpg is found by its name anyway
email: "jane@example.com"           # optional
linkedin: "https://www.linkedin.com/in/..."   # optional
scholar: "https://scholar.google.com/citations?user=..."   # optional
researchgate: "https://www.researchgate.net/profile/..."   # optional
website: "https://..."              # optional
groups: [molecular-dynamics]        # optional; file names from src/content/groups
order: 100                          # optional; lower numbers first within a batch
---
```

People without a photo get a monogram tile.

### The academic tree

The tree on the People page is built from `batch` alone. It is a Pythagoras tree
(`src/components/PythagorasTree.astro`, geometry in `src/lib/pythagoras.ts`): squares on squares
at 45°, nine levels. Each generation of five batches (11–15, 16–20, 21–25 ...) sits one level
higher, on highlighted squares, with leader lines to cards of names (mentors filled green, admins
outlined, members abroad in brass). Hovering a batch lights its line down to the trunk; the tree
leans gently toward the cursor. On phones the cards become a list below the tree. Add a person
file and they appear in both; a new batch gets its own square automatically.

### What happens by itself

Every build (each save, and nightly) works out everything date-dependent:

- **Events** (`src/lib/events.ts`): past events move to "past" after their last day (Dhaka
  time); `soon` stops applying once a date is set; `open` closes on its date; the home page's
  large band picks the featured upcoming event, else the next dated one, else the latest past one.
- **Batches** (`src/lib/batches.ts`, anchored by `site.batches` in `src/lib/site.ts`): one batch a
  semester, graduating after 8. A position of just `Undergraduate` shows the current year and
  semester; when a batch graduates (every 6 months, with half a month's grace) its admins are shown
  as mentors everywhere (`getPeople()` in `src/lib/people.ts` applies this; always use it instead of `getCollection('people')`).
- **Links**: `scripts/check-links.mjs` fails the build on any broken link inside the site;
  `.github/workflows/links.yml` checks external links every Monday and opens an issue if any break.

### Content checks

`src/lib/checks.ts` runs on every build. It stops the build for a misspelled research group or
focus area, and warns (yellow annotations on GitHub) about members abroad whose institution is
missing from `institutions.yaml`, photos named after no one, duplicate people, unknown project
supervisors, and past events still marked `soon` or `open`. The content rules in
`src/content.config.ts` accept blank fields as "left out", so forms and hand edits behave the same.

### Add an event

Create `src/content/events/short-name.md`:

```yaml
---
title: "Workshop title"
date: 2026-11-20
endDate: 2026-11-21          # optional, for multi-day events
kind: Workshop               # Webinar | Webinar series | Workshop | Competition | Seminar | Talk
summary: "One or two sentences shown in lists."
speakers:
  - name: "Dr. Example"
    role: "Position, Institution"
    date: 2026-11-20         # optional, for series with one speaker per day
    topic: "Talk title"      # optional
register: "https://forms.gle/..."     # optional; shows a Register button while upcoming
recording: "https://youtu.be/..."     # optional; shows Watch the recording
post: "https://www.facebook.com/..."  # optional
featured: false              # true puts it in the dark band on the home page (one at a time)
open: false                  # true for an open call with no fixed date (e.g. a competition)
page: true                   # false for archive-only events without their own page
---

The full description goes here.
```

Events move from "upcoming" to "past" automatically by date: the site rebuilds every night, so an
event moves the night after it ends.

### Add a publication

Add an entry at the top of `src/content/publications.yaml`:

```yaml
- id: surname-2026-keyword        # unique
  authors: [A. B. Surname, C. D. Other]
  title: >-
    Full title of the article
  venue: Journal Name
  year: 2026
  volume: "12"
  issue: "3"                      # optional
  pages: "101234"
  doi: 10.1016/j.xxxx.2026.101234
  area: Thermofluid Systems       # optional; must match a research area title to filter by it
```

Authors who are AASML members (matched by surname and first initial against the People files)
are set in bold automatically.

### Add a blog post

Create `src/content/blog/short-name.md` with `title`, `summary`, `topic`, and optionally
`author`, `authorNote`, `date` and `order`. Write the post below the frontmatter in Markdown. To
add images, put them next to the file and write `![Description](./my-figure.png)`.

### Add gallery photos

Drop `.jpg`, `.png` or `.webp` files into `src/assets/gallery/`. The file name becomes the caption,
and a date at the start sorts them: `2026-07-01-beyond-the-continuum-session-one.jpg`.

---

## 3. Design notes

- **Colors** are tokens at the top of `src/styles/global.css`. The primary green is the logo's.
- **Typefaces**: Archivo (headings and interface, used at an expanded width that echoes the
  logo) and Source Serif 4 (reading text). Both are bundled with the site; no Google Fonts calls.
- **Background linework** is generated from real physics at build time (`src/lib/motifs.ts`):
  potential-flow streamlines, a graded computational mesh, an atomic lattice and isotherm contours.
  The home hero is an O-grid mesh and streamlines around a rotating cylinder, with tracer particles
  advected live. It pauses when off screen, and is static for visitors who ask for reduced motion.
- **Background field** (`src/components/ScrollField.astro`) sits behind every page. At the top
  and bottom it shows the flow clouds: dye advected through a simulated turbulent flow
  (`scripts/render-clouds.py`, needs Python with numpy, scipy and Pillow), drifting slowly along
  that same velocity field (`src/components/FlowClouds.astro`). As visitors scroll into the middle
  of a page the clouds thin out and a quiet atomic lattice fades in (`src/scripts/crystal.ts`):
  small hollow atoms and hairline bonds, with two grains meeting along a curved grain boundary
  and a small void outlined in faint brass, vibrating very slightly. Near the footer the clouds return. Everything stays still for visitors who
  prefer reduced motion. To change cloud colours, edit the `render(...)` calls at the bottom of
  the script and run `python scripts/render-clouds.py`.
- **Order within a batch** (People page and academic tree) follows each person's `order` field.
- Old Google Sites addresses (for example `/why-join-aasml`) redirect to their new pages. The list
  is in `astro.config.mjs`.

---

## 4. Hosting and deployment

The site is hosted on **GitHub Pages** from this repository, at `www.aasmlab.org`.

- `.github/workflows/deploy.yml` builds and publishes on every push to `main`, every night at
  midnight Dhaka time, and on demand (Actions tab, "Deploy website", "Run workflow").
- `.github/workflows/check.yml` test-builds pull requests without publishing.
- Repository settings, Pages: Source "GitHub Actions", custom domain `www.aasmlab.org`,
  "Enforce HTTPS" on.
- DNS at the registrar: `CNAME www -> aasmlab.github.io`, and `A @` records for
  185.199.108.153, 185.199.109.153, 185.199.110.153 and 185.199.111.153.

The handbook's "Domain and hosting" section has the full steps, the domain renewal note and a
table of lab records to keep.
