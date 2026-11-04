/**
 * Build-time world map helpers. The land is drawn as a field of dots (one per grid cell that
 * falls on land), echoing the lattice and tracer particles used elsewhere on the site.
 * The projection is cropped from North America to South Asia, where our routes run.
 */
import { geoNaturalEarth1, geoContains } from 'd3-geo';
import { feature } from 'topojson-client';
import land110 from 'world-atlas/land-110m.json';

export const MAP_W = 1000;
export const MAP_H = 440;

export function projection() {
  return geoNaturalEarth1().fitExtent(
    [
      [10, 10],
      [MAP_W - 10, MAP_H - 10],
    ],
    {
      type: 'MultiPoint',
      coordinates: [
        [-128, 14],
        [-128, 60],
        [104, 10],
        [104, 58],
        [-10, 66],
        [20, 4],
      ],
    } as any,
  );
}

let cache: string | undefined;

/** Path data for the dotted land: zero-length segments drawn with round caps become dots. */
export function landDots(step = 7) {
  if (cache) return cache;
  const proj = projection();
  const land = feature(land110 as any, (land110 as any).objects.land) as any;
  const out: string[] = [];
  for (let y = step / 2; y < MAP_H; y += step) {
    // offset alternate rows so the dots sit on a close-packed (hexagonal) grid
    const row = Math.round(y / step);
    for (let x = step / 2 + (row % 2 ? step / 2 : 0); x < MAP_W; x += step) {
      const ll = proj.invert!([x, y]);
      if (ll && geoContains(land, ll)) out.push(`M${x.toFixed(1)} ${y.toFixed(1)}h0`);
    }
  }
  cache = out.join('');
  return cache;
}
