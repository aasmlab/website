import type { APIRoute, GetStaticPaths } from 'astro';
import { motifMarkup, isolines } from '../../lib/motifs';

/**
 * Background linework as standalone SVG files, so pages reference a small cached
 * image instead of carrying thousands of path points in their HTML.
 * Files: /motifs/{kind}-{seed}-{tone}.svg, plus /motifs/footer.svg.
 */
export const MOTIF_SEEDS = 12;
const kinds = ['flow', 'mesh', 'lattice', 'contours'] as const;
const tones = { light: '#3d7657', dark: '#9fbcaa', strong: '#3d7657' } as const;

const W = 1200;
const H = 600;
const style = (stroke: string, tone: string) => `<style>
path,circle{fill:none;stroke:${stroke};stroke-width:1;vector-effect:non-scaling-stroke}
.m-flow path{stroke-opacity:.26}.m-flow circle{stroke-opacity:.45}
.m-mesh path{stroke-opacity:.17}
.m-lattice circle{stroke-opacity:.22}.m-lattice .bond{stroke-opacity:.06}
.m-contours path{stroke-opacity:.2}
${tone === 'dark' ? 'path,circle{stroke-opacity:.16!important}' : tone === 'strong' ? 'path,circle{stroke-opacity:.42!important}' : ''}
</style>`;
const tidy = (s: string) => s.replace(/(\d)\.\d/g, '$1');

export const getStaticPaths = (() => {
  const paths = [{ params: { file: 'footer' }, props: { footer: true, kind: 'contours', seed: 0, tone: 'dark' } }];
  for (const kind of kinds)
    for (let seed = 0; seed < MOTIF_SEEDS; seed++)
      for (const tone of Object.keys(tones) as (keyof typeof tones)[])
        paths.push({ params: { file: `${kind}-${seed}-${tone}` }, props: { footer: false, kind, seed, tone } });
  return paths;
}) satisfies GetStaticPaths;

export const GET: APIRoute = ({ props }) => {
  const { footer, kind, seed, tone } = props as { footer: boolean; kind: (typeof kinds)[number]; seed: number; tone: keyof typeof tones };
  const body = footer
    ? `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="640" viewBox="0 0 1600 640" preserveAspectRatio="xMidYMid slice"><path d="${tidy(isolines(1600, 640, 23, { levels: 16, cell: 16 }))}" fill="none" stroke="#9fbcaa" stroke-opacity=".13"/></svg>`
    : `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">${style(tones[tone], tone)}${tidy(motifMarkup(kind, W, H, seed + 1))}</svg>`;
  return new Response(body, { headers: { 'Content-Type': 'image/svg+xml' } });
};
