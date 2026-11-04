/**
 * Generators for the background linework. Everything here runs at build time and
 * returns SVG path data, so the pages ship as static vectors with no runtime cost.
 * Each motif stands for one of the lab's scales: streamlines (continuum flow),
 * computational mesh (discretisation) and an atomic lattice (molecular dynamics).
 */

/** Small deterministic PRNG so builds are reproducible. */
export function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const f1 = (n: number) => Math.round(n * 10) / 10;

/* ------------------------------------------------------------------
   Potential flow past a rotating cylinder
   Complex potential w(z) = U (z + R²/z) + iΓ/(2π) ln z, with R = U = 1.
   ------------------------------------------------------------------ */
export interface FlowSpec {
  width: number;
  height: number;
  cx: number; // cylinder centre in px
  cy: number;
  scale: number; // px per cylinder radius
  gamma: number; // Γ / (4π U R)
}

export function flowVelocity(x: number, y: number, gamma: number): [number, number] {
  const r2 = x * x + y * y;
  // dw/dz = 1 - 1/z² + iG/z   where G = Γ/(2π) = 2·gamma
  const G = 2 * gamma;
  const zr = x / r2; // 1/z = conj(z)/|z|²
  const zi = -y / r2;
  const z2r = zr * zr - zi * zi; // 1/z²
  const z2i = 2 * zr * zi;
  const dwr = 1 - z2r - G * zi; // real part of 1 - 1/z² + iG/z
  const dwi = -z2i + G * zr;
  return [dwr, -dwi]; // u - iv = dw/dz
}

export function streamlines(spec: FlowSpec, opts: { count?: number; spread?: number } = {}) {
  const { width, height, cx, cy, scale, gamma } = spec;
  const count = opts.count ?? 34;
  const xMin = -cx / scale - 0.4;
  const xMax = (width - cx) / scale + 0.4;
  const yTop = cy / scale + 0.6;
  const yBot = -(height - cy) / scale - 0.6;
  const lines: string[] = [];
  const ds = 0.02;
  for (let k = 0; k < count; k++) {
    let y = yBot + ((yTop - yBot) * (k + 0.5)) / count;
    let x = xMin;
    const pts: [number, number][] = [];
    for (let step = 0; step < 4000; step++) {
      // RK2 along arc length
      const [u1, v1] = flowVelocity(x, y, gamma);
      const m1 = Math.hypot(u1, v1) || 1;
      const xm = x + (u1 / m1) * ds * 0.5;
      const ym = y + (v1 / m1) * ds * 0.5;
      const [u2, v2] = flowVelocity(xm, ym, gamma);
      const m2 = Math.hypot(u2, v2) || 1;
      x += (u2 / m2) * ds;
      y += (v2 / m2) * ds;
      if (x * x + y * y < 1.0004) break;
      if (step % 5 === 0) pts.push([cx + x * scale, cy - y * scale]);
      if (x > xMax || y > yTop + 2 || y < yBot - 2) break;
    }
    if (pts.length > 4) lines.push('M' + pts.map((p) => `${f1(p[0])} ${f1(p[1])}`).join('L'));
  }
  return lines;
}

/** O-grid around the cylinder: geometric radial spacing, as a CFD mesher would build it. */
export function oGrid(spec: FlowSpec, opts: { spokes?: number; rings?: number; growth?: number } = {}) {
  const { cx, cy, scale } = spec;
  const spokes = opts.spokes ?? 64;
  const rings = opts.rings ?? 16;
  const growth = opts.growth ?? 1.13;
  const radii: number[] = [];
  let r = 1;
  for (let i = 0; i < rings; i++) {
    radii.push(r * scale);
    r *= growth;
  }
  const rMax = radii[radii.length - 1];
  const spokePaths: string[] = [];
  for (let i = 0; i < spokes; i++) {
    const a = (i / spokes) * Math.PI * 2;
    const c = Math.cos(a);
    const s = Math.sin(a);
    spokePaths.push(`M${f1(cx + c * scale)} ${f1(cy + s * scale)}L${f1(cx + c * rMax)} ${f1(cy + s * rMax)}`);
  }
  return { radii: radii.map(f1), spokes: spokePaths, rMax };
}

/* ------------------------------------------------------------------
   Graded triangular mesh: denser near one edge, like boundary-layer refinement.
   ------------------------------------------------------------------ */
export function triMesh(width: number, height: number, seed = 7, opts: { cols?: number; jitter?: number } = {}) {
  const rand = rng(seed);
  const cols = opts.cols ?? 26;
  const jitter = opts.jitter ?? 0.28;
  // Row heights grow geometrically from the bottom edge
  const ys: number[] = [height];
  let h = height / 70;
  while (ys[ys.length - 1] > -h) {
    ys.push(ys[ys.length - 1] - h);
    h *= 1.16;
  }
  const dx = width / cols;
  const grid: [number, number][][] = ys.map((y, j) =>
    Array.from({ length: cols + 2 }, (_, i) => {
      const edge = j === 0;
      const jx = edge ? 0 : (rand() - 0.5) * dx * jitter;
      const rowH = j > 0 ? ys[j - 1] - y : 0;
      const jy = edge ? 0 : (rand() - 0.5) * rowH * jitter;
      return [(i - 0.5) * dx + (j % 2 ? dx / 2 : 0) + jx, y + jy];
    }),
  );
  const segs: string[] = [];
  const seg = (a: [number, number], b: [number, number]) => segs.push(`M${f1(a[0])} ${f1(a[1])}L${f1(b[0])} ${f1(b[1])}`);
  for (let j = 0; j < grid.length; j++) {
    for (let i = 0; i < grid[j].length; i++) {
      const p = grid[j][i];
      if (i + 1 < grid[j].length) seg(p, grid[j][i + 1]);
      if (j + 1 < grid.length) {
        seg(p, grid[j + 1][i]);
        const k = j % 2 ? i + 1 : i - 1;
        if (k >= 0 && k < grid[j + 1].length) seg(p, grid[j + 1][k]);
      }
    }
  }
  return segs.join('');
}

/* ------------------------------------------------------------------
   Close-packed atomic layer with a vacancy and a small thermal jitter.
   ------------------------------------------------------------------ */
export function lattice(width: number, height: number, seed = 3, opts: { a?: number; vacancies?: number } = {}) {
  const rand = rng(seed);
  const a = opts.a ?? 34;
  const rowH = (a * Math.sqrt(3)) / 2;
  const atoms: { x: number; y: number }[] = [];
  for (let j = -1; j * rowH < height + a; j++) {
    for (let i = -1; i * a < width + a; i++) {
      atoms.push({
        x: i * a + (j % 2 ? a / 2 : 0) + (rand() - 0.5) * a * 0.06,
        y: j * rowH + (rand() - 0.5) * a * 0.06,
      });
    }
  }
  const vac = new Set<number>();
  for (let v = 0; v < (opts.vacancies ?? 3); v++) vac.add(Math.floor(rand() * atoms.length));
  const kept = atoms.filter((_, i) => !vac.has(i));
  // Bonds to nearest neighbours
  const bonds: string[] = [];
  for (let i = 0; i < kept.length; i++) {
    for (let k = i + 1; k < kept.length; k++) {
      const d = Math.hypot(kept[i].x - kept[k].x, kept[i].y - kept[k].y);
      if (d < a * 1.12) bonds.push(`M${f1(kept[i].x)} ${f1(kept[i].y)}L${f1(kept[k].x)} ${f1(kept[k].y)}`);
    }
  }
  return { atoms: kept.map((p) => ({ x: f1(p.x), y: f1(p.y) })), bonds: bonds.join(''), r: f1(a * 0.3) };
}

/* ------------------------------------------------------------------
   Isotherms of a smooth temperature field, traced with marching squares.
   ------------------------------------------------------------------ */
export function isolines(width: number, height: number, seed = 11, opts: { levels?: number; cell?: number } = {}) {
  const rand = rng(seed);
  const sources = Array.from({ length: 5 }, () => ({
    x: rand() * width,
    y: rand() * height,
    s: (0.18 + rand() * 0.25) * Math.max(width, height),
    a: 0.6 + rand() * 0.8,
  }));
  const T = (x: number, y: number) =>
    sources.reduce((t, s) => t + s.a * Math.exp(-((x - s.x) ** 2 + (y - s.y) ** 2) / (2 * s.s * s.s)), 0);
  const cell = opts.cell ?? 14;
  const nx = Math.ceil(width / cell) + 1;
  const ny = Math.ceil(height / cell) + 1;
  const v: number[][] = [];
  let lo = Infinity;
  let hi = -Infinity;
  for (let j = 0; j < ny; j++) {
    v.push([]);
    for (let i = 0; i < nx; i++) {
      const t = T(i * cell, j * cell);
      v[j].push(t);
      lo = Math.min(lo, t);
      hi = Math.max(hi, t);
    }
  }
  const levels = opts.levels ?? 14;
  const segs: string[] = [];
  for (let l = 1; l < levels; l++) {
    const iso = lo + ((hi - lo) * l) / levels;
    for (let j = 0; j < ny - 1; j++) {
      for (let i = 0; i < nx - 1; i++) {
        const c = [v[j][i], v[j][i + 1], v[j + 1][i + 1], v[j + 1][i]];
        const x0 = i * cell;
        const y0 = j * cell;
        const corners: [number, number][] = [
          [x0, y0],
          [x0 + cell, y0],
          [x0 + cell, y0 + cell],
          [x0, y0 + cell],
        ];
        const pts: [number, number][] = [];
        for (let e = 0; e < 4; e++) {
          const a = c[e];
          const b = c[(e + 1) % 4];
          if ((a - iso) * (b - iso) < 0) {
            const t = (iso - a) / (b - a);
            const p = corners[e];
            const q = corners[(e + 1) % 4];
            pts.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]);
          }
        }
        if (pts.length >= 2) segs.push(`M${f1(pts[0][0])} ${f1(pts[0][1])}L${f1(pts[1][0])} ${f1(pts[1][1])}`);
        if (pts.length === 4) segs.push(`M${f1(pts[2][0])} ${f1(pts[2][1])}L${f1(pts[3][0])} ${f1(pts[3][1])}`);
      }
    }
  }
  return segs.join('');
}

/** SVG markup for one motif, used by the Motif component. */
export function motifMarkup(kind: 'flow' | 'mesh' | 'lattice' | 'contours', W: number, H: number, seed: number) {
  if (kind === 'flow') {
    const cx = 860 + (seed % 3) * 40;
    const ls = streamlines({ width: W, height: H, cx, cy: 330, scale: 70, gamma: 0.15 + (seed % 4) * 0.05 }, { count: 26 });
    return '<g class="m-flow">' + ls.map((d) => '<path d="' + d + '"/>').join('') + '<circle cx="' + cx + '" cy="330" r="70"/></g>';
  }
  if (kind === 'mesh') return '<g class="m-mesh"><path d="' + triMesh(W, H, seed, { cols: 30 }) + '"/></g>';
  if (kind === 'lattice') {
    const l = lattice(W, H, seed, { a: 38, vacancies: 4 });
    const atoms = l.atoms.map((p) => '<circle cx="' + p.x + '" cy="' + p.y + '" r="' + l.r + '"/>').join('');
    return '<g class="m-lattice"><path class="bond" d="' + l.bonds + '"/>' + atoms + '</g>';
  }
  return '<g class="m-contours"><path d="' + isolines(W, H, seed, { levels: 14, cell: 14 }) + '"/></g>';
}
