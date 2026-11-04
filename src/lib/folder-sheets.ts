/**
 * What shows inside each Resources folder: its first few items as sheets, with a blog
 * post's cover or a generated picture for videos.
 */
import { getCollection } from 'astro:content';
import { getImage } from 'astro:assets';
import { formatDate } from './site';
import { folderItems, type Folder } from './resources';
import type { Sheet } from '../components/GlassFolder.astro';

const SHEET_VARIANTS = 4; // matches src/pages/art/[file].webp.ts

export async function folderSheets(folder: Folder): Promise<Sheet[]> {
  const items = await folderItems(folder.id);
  const covers = new Map<string, string>();
  if (folder.id === 'blog') {
    for (const p of await getCollection('blog'))
      if (p.data.cover) covers.set(`/blog/${p.id}`, (await getImage({ src: p.data.cover, width: 408 })).src);
  }
  return items.slice(0, 3).map((item, i) => {
    const n = (i + folder.seed) % SHEET_VARIANTS;
    const short = /drive/i.test(item.kind) ? 'Drive' : item.video ? 'Video' : /pdf/i.test(item.kind) ? 'PDF' : undefined;
    return {
      name: item.title,
      meta: folder.id === 'blog' ? (item.date ? formatDate(item.date, { month: 'short', year: 'numeric' }) : 'Article') : short,
      image: covers.get(item.href) ?? (item.video ? `/art/sheet-nightfall-${n}.webp` : undefined),
      video: item.video,
    };
  });
}

export const countLabel = (folder: Folder, n: number) => `${n} ${folder.noun[n === 1 ? 0 : 1]}`;
