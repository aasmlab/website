// Runs after every build (npm run build): checks that every link from one page of the site to
// another, and every image or file the pages use, really exists in the built site (dist/).
// A broken one stops the build, so a mistyped link like /reserch never reaches the live site.
// Links to other websites are checked once a week by .github/workflows/links.yml instead.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const dist = 'dist';
const pages = (readdirSync(dist, { recursive: true })).filter((f) => f.endsWith('.html'));

const exists = (path) => {
  const p = join(dist, decodeURIComponent(path));
  if (existsSync(p) && statSync(p).isFile()) return true;
  return existsSync(join(p, 'index.html')) || existsSync(p + '.html');
};

const broken = [];
for (const page of pages) {
  const html = readFileSync(join(dist, page), 'utf8');
  for (const [, attr, raw] of html.matchAll(/\s(href|src)="([^"]+)"/g)) {
    if (!raw.startsWith('/') || raw.startsWith('//')) continue; // other websites, mail, anchors
    const path = raw.split(/[?#]/)[0];
    if (path && !exists(path)) broken.push({ page: '/' + relative(dist, join(dist, page)).replaceAll('\\', '/'), attr, raw });
  }
}

if (broken.length) {
  const where = (b) => b.page.replace(/index\.html$/, '');
  console.error(`\nBroken links inside the site (${broken.length}):`);
  for (const b of broken) {
    const msg = `the page ${where(b)} links to ${b.raw}, which does not exist`;
    console.error(process.env.GITHUB_ACTIONS ? `::error title=Broken link::${msg}` : `  - ${msg}`);
  }
  console.error('\nFix the link (check its spelling) or create the missing page, then save again.\n');
  process.exit(1);
}
console.log(`Link check: ${pages.length} pages, no broken links inside the site.`);
