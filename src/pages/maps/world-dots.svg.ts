import type { APIRoute } from 'astro';
import { landDots, MAP_W, MAP_H } from '../../lib/worldmap';

/** The dotted land layer of the People page map, served as a cached image. */
export const GET: APIRoute = () =>
  new Response(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${MAP_W}" height="${MAP_H}" viewBox="0 0 ${MAP_W} ${MAP_H}"><path d="${landDots()}" fill="none" stroke="#3d7657" stroke-opacity=".38" stroke-width="2.6" stroke-linecap="round"/></svg>`,
    { headers: { 'Content-Type': 'image/svg+xml' } },
  );
