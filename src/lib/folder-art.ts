/**
 * Artwork for the Resources folders: a domain-warped noise field shaded as a liquid surface
 * (marbled ink, or a long-exposure streak), in the lab's palette. Rendered at build time into
 * WebP files by src/pages/art/[file].webp.ts, so visitors' browsers do no painting.
 *
 * Adapted from the "Glass Folder Cards" component's art generator.
 */

export type ArtRecipe = {
  /** `marble` folds the colours through each other; `streak` pulls them into a long exposure */
  style: 'marble' | 'streak';
  colors: string[];
  scale?: number;
  warp?: number;
  angle?: number;
  gloss?: number;
  veins?: number;
};

export const ART: Record<string, ArtRecipe> = {
  // forest ink folding through brass
  canopy: {
    style: 'marble',
    colors: ['#04170d', '#0b4d2c', '#3d7657', '#0a2416', '#9a7637', '#e2c88f', '#f6f7f3'],
    scale: 0.7,
    warp: 3.4,
    angle: 2.1,
    gloss: 0.5,
    veins: 0.5,
  },
  // the pastel clouds of the page background, pulled into a long exposure
  mist: {
    style: 'streak',
    colors: ['#f6f7f3', '#d4e6da', '#9fbcaa', '#eadfc8', '#c9d9e4', '#8fb0c4', '#f3f5f0'],
    scale: 0.7,
    warp: 1.6,
    angle: 0.35,
    gloss: 0.25,
    veins: 0,
  },
  // deep green at night, a streak of brass through it
  nightfall: {
    style: 'streak',
    colors: ['#020a06', '#062b19', '#1f5c3c', '#0b1a12', '#9a7637', '#d9bd84', '#1a3527'],
    scale: 0.7,
    warp: 1.4,
    angle: -0.62,
    gloss: 0.2,
    veins: 0,
  },
  // warm parchment and brass with a vein of moss
  parchment: {
    style: 'marble',
    colors: ['#f6f1e4', '#e2c88f', '#9a7637', '#2a2414', '#3d7657', '#9fbcaa', '#eef3ee'],
    scale: 0.75,
    warp: 3.6,
    angle: 0.8,
    gloss: 0.45,
    veins: 0.45,
  },
};

function hexToRgb(hex: string): [number, number, number] {
  let h = hex.trim().replace(/^#/, '');
  if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
  const n = /^[0-9a-f]{6}$/i.test(h) ? parseInt(h, 16) : 0x808080;
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** A small seedable PRNG (mulberry32) */
function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A stable small integer for a string */
export function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** Seeded gradient noise, summed into fractal octaves with a rotation between each */
function makeFbm(seed: number): (x: number, y: number, octaves: number) => number {
  const r = rng(seed);
  const perm = new Uint8Array(512);
  const grad = new Float32Array(512);
  const p: number[] = [];
  for (let i = 0; i < 256; i++) p.push(i);
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [p[i], p[j]] = [p[j], p[i]];
  }
  for (let i = 0; i < 512; i++) perm[i] = p[i & 255];
  for (let i = 0; i < 256; i++) {
    const a = r() * Math.PI * 2;
    grad[i * 2] = Math.cos(a);
    grad[i * 2 + 1] = Math.sin(a);
  }
  const noise = (x: number, y: number): number => {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const xf = x - xi;
    const yf = y - yi;
    const X = xi & 255;
    const Y = yi & 255;
    const h00 = perm[X + perm[Y]] * 2;
    const h10 = perm[X + 1 + perm[Y]] * 2;
    const h01 = perm[X + perm[Y + 1]] * 2;
    const h11 = perm[X + 1 + perm[Y + 1]] * 2;
    const d00 = grad[h00] * xf + grad[h00 + 1] * yf;
    const d10 = grad[h10] * (xf - 1) + grad[h10 + 1] * yf;
    const d01 = grad[h01] * xf + grad[h01 + 1] * (yf - 1);
    const d11 = grad[h11] * (xf - 1) + grad[h11 + 1] * (yf - 1);
    const u = xf * xf * xf * (xf * (xf * 6 - 15) + 10);
    const v = yf * yf * yf * (yf * (yf * 6 - 15) + 10);
    return d00 + u * (d10 - d00) + v * (d01 - d00 + u * (d11 - d01 - d10 + d00));
  };
  return (x, y, octaves) => {
    let sum = 0;
    let amp = 0.5;
    for (let i = 0; i < octaves; i++) {
      sum += amp * noise(x, y);
      const nx = 1.6 * x + 1.2 * y + 7.1;
      y = -1.2 * x + 1.6 * y + 3.3;
      x = nx;
      amp *= 0.5;
    }
    return sum;
  };
}

/**
 * Paint a recipe into RGB pixels. The field is domain-warped twice, normalised by its own
 * percentiles so every seed spans the palette, then lit as the height of a liquid surface.
 */
export function paintArt(width: number, height: number, recipe: ArtRecipe, seed: number): Uint8Array {
  const w = Math.max(1, Math.round(width));
  const h = Math.max(1, Math.round(height));
  const stops = recipe.colors.map((c, i) => ({ t: i / (recipe.colors.length - 1), c: hexToRgb(c) }));
  const scale = recipe.scale ?? 0.7;
  const warp = recipe.warp ?? 3;
  const gloss = recipe.gloss ?? 0.4;
  const veins = recipe.veins ?? 0;
  const streak = recipe.style === 'streak';
  const fbm = makeFbm(seed * 977 + 13);
  const r = rng(seed + 1);
  const ox = r() * 50;
  const oy = r() * 50;
  const angle = (recipe.angle ?? 0) + (r() - 0.5) * 0.5;
  const ca = Math.cos(angle);
  const sa = Math.sin(angle);
  const m = Math.min(w, h);
  const F = new Float32Array(w * h);
  const Q = new Float32Array(w * h);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const u = (x - w / 2) / m;
      const v = (y - h / 2) / m;
      let px = (u * ca - v * sa) * scale;
      let py = (u * sa + v * ca) * scale;
      if (streak) {
        px *= 0.14;
        py *= 2.2;
      }
      px += ox;
      py += oy;
      const qx = fbm(px, py, 3);
      const qy = fbm(px + 5.2, py + 1.3, 3);
      const rx = fbm(px + warp * qx + 1.7, py + warp * qy + 9.2, 3);
      const ry = fbm(px + warp * qx + 8.3, py + warp * qy + 2.8, 3);
      F[y * w + x] = fbm(px + warp * rx, py + warp * ry, 4);
      Q[y * w + x] = Math.sqrt(qx * qx + qy * qy);
    }
  }

  const sample: number[] = [];
  const stride = Math.max(1, Math.floor(F.length / 4096));
  for (let i = 0; i < F.length; i += stride) sample.push(F[i]);
  sample.sort((a, b) => a - b);
  const lo = sample[Math.floor(sample.length * 0.02)];
  const hi = sample[Math.floor(sample.length * 0.98)];
  const k = 1 / (hi - lo || 1);
  const [lx, ly, lz] = [-0.55, -0.65, 0.52];
  const slope = k * m * 0.012;
  const out = new Uint8Array(w * h * 3);
  const clamp = (n: number) => (n < 0 ? 0 : n > 255 ? 255 : n);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      let t = (F[i] - lo) * k;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      let j = 1;
      while (j < stops.length - 1 && stops[j].t < t) j++;
      const a = stops[j - 1];
      const b = stops[j];
      let f = (t - a.t) / (b.t - a.t || 1);
      f = f < 0 ? 0 : f > 1 ? 1 : f;
      f = f * f * (3 - 2 * f);
      const gx = (F[x < w - 1 ? i + 1 : i] - F[x > 0 ? i - 1 : i]) * slope;
      const gy = (F[y < h - 1 ? i + w : i] - F[y > 0 ? i - w : i]) * slope;
      const nd = (-gx * lx - gy * ly + lz) / Math.sqrt(gx * gx + gy * gy + 1);
      const spec = Math.pow(nd > 0 ? nd : 0, 24) * gloss * 255;
      const silk = 1 + 0.035 * Math.sin(t * 150 + Q[i] * 24);
      const vein = veins * Math.max(0, 1 - Math.abs(Q[i] - 0.42) * 14) * 0.6;
      const lit = (0.82 + 0.28 * nd) * silk * (1 - vein);
      for (let c = 0; c < 3; c++) out[i * 3 + c] = clamp((a.c[c] + (b.c[c] - a.c[c]) * f) * lit + spec);
    }
  }
  return out;
}
