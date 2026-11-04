import type { APIRoute, GetStaticPaths } from 'astro';
import sharp from 'sharp';
import { ART, paintArt } from '../../lib/folder-art';
import { folders } from '../../lib/resources';

/**
 * Folder artwork as WebP files, painted at build time:
 * /art/folder-{recipe}-{seed}.webp for the back panels, /art/sheet-{recipe}-{n}.webp for the
 * picture sheets inside them. Drawn at 1.5× the size they are shown at.
 */
const D = 1.5;
export const SHEET_VARIANTS = 4;

export const getStaticPaths = (() => {
  const paths = folders.map((f) => ({
    params: { file: `folder-${f.art}-${f.seed}` },
    props: { recipe: f.art, seed: f.seed, w: 364, h: 296 },
  }));
  for (const recipe of ['nightfall'])
    for (let n = 0; n < SHEET_VARIANTS; n++)
      paths.push({ params: { file: `sheet-${recipe}-${n}` }, props: { recipe, seed: 40 + n * 17, w: 272, h: 184 } });
  return paths;
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) => {
  const { recipe, seed, w, h } = props as { recipe: string; seed: number; w: number; h: number };
  const width = Math.round(w * D);
  const height = Math.round(h * D);
  const pixels = paintArt(width, height, ART[recipe], seed);
  const webp = await sharp(Buffer.from(pixels), { raw: { width, height, channels: 3 } })
    .webp({ quality: 82 })
    .toBuffer();
  return new Response(new Uint8Array(webp), {
    headers: { 'Content-Type': 'image/webp', 'Cache-Control': 'public, max-age=31536000' },
  });
};
