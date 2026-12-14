/**
 * The Pythagoras tree for the AASML tree on the People page (PythagorasTree.astro).
 *
 * A square, and on its top edge a right triangle whose two other sides carry two smaller
 * squares; and so on, `DEPTH` levels (more if the lab ever needs them). With a 45° triangle each
 * child is 1/√2 of its parent. Each generation of batches sits on one level of squares, oldest
 * lowest, on badges: the highest squares of that level that are far enough apart to label.
 */

type Pt = { x: number; y: number };
/** `parent` is the index in the returned list of the square this one grows from (-1 for the trunk) */
export type Square = { level: number; pts: Pt[]; c: Pt; s: number; parent: number };

export const DEPTH = 9;
export const ANGLE = 45; // the right triangle's angle at the left square, in degrees

/** All squares of the tree, from a base square of side `s` at the origin, `depth` levels deep */
export function pythagoras(s: number, depth = DEPTH) {
  const squares: Square[] = [];
  const th = (ANGLE * Math.PI) / 180;
  const grow = (p0: Pt, side: number, a: number, level: number, parent: number) => {
    const c = Math.cos(a);
    const sn = Math.sin(a);
    // base along angle a; "up" is the base direction turned a quarter left (screen y points down)
    const p1 = { x: p0.x + side * c, y: p0.y + side * sn };
    const up = { x: side * sn, y: -side * c };
    const p3 = { x: p0.x + up.x, y: p0.y + up.y };
    const p2 = { x: p1.x + up.x, y: p1.y + up.y };
    const me = squares.push({ level, pts: [p0, p1, p2, p3], c: { x: (p0.x + p2.x) / 2, y: (p0.y + p2.y) / 2 }, s: side, parent }) - 1;
    if (level === depth) return;
    const sl = side * Math.cos(th);
    const sr = side * Math.sin(th);
    const al = a - th;
    grow(p3, sl, al, level + 1, me);
    const apex = { x: p3.x + sl * Math.cos(al), y: p3.y + sl * Math.sin(al) };
    grow(apex, sr, a + (Math.PI / 2 - th), level + 1, me);
  };
  grow({ x: -s / 2, y: 0 }, s, 0, 0, -1);
  return squares;
}

/** A badge's side: its square's, or `min` where the square is smaller (deep in the crown) */
export const badgeSide = (q: Square, min: number) => Math.max(q.s, min);

/**
 * Pick `n` squares on a level to carry batch badges: the highest first, each at least `sep`
 * square-widths from the others on its level, and clear of the badges already placed (`taken`)
 * where a badge is enlarged past its square; then ordered left to right. Returns fewer than `n`
 * when the level has no room, so the caller can try the next level up.
 */
export function pick(squares: Square[], level: number, n: number, { sep = 1.7, min = 0, taken = [] as Square[] } = {}) {
  const pool = squares.filter((q) => q.level === level).sort((a, b) => a.c.y - b.c.y);
  const out: Square[] = [];
  const clear = (q: Square, o: Square) => {
    const d = Math.hypot(o.c.x - q.c.x, o.c.y - q.c.y);
    if (o.level === q.level && d < q.s * sep) return false;
    // squares of the tree never overlap their neighbours; enlarged badges might, so keep them
    // apart by half their diagonals
    const grown = badgeSide(q, min) > q.s || badgeSide(o, min) > o.s;
    return !grown || d >= ((badgeSide(q, min) + badgeSide(o, min)) / 2) * Math.SQRT2 * 1.05;
  };
  for (const q of pool) {
    if (out.length === n) break;
    if ([...taken, ...out].every((o) => clear(q, o))) out.push(q);
  }
  return out.sort((a, b) => a.c.x - b.c.x);
}

/**
 * Place batch badges in rows: one row per generation (`counts[k]` batches in row k), the oldest
 * just above the trunk and each row higher than the last, batches left to right within a row.
 * A row takes whichever squares of the tree lie near its height, preferring larger ones, centred
 * and spread evenly, with no badge touching another. The rows span the crown from the trunk to the
 * top; when a generation is added they close up to make room (`spare` keeps rows free at the top).
 */
export function placeRows(squares: Square[], counts: number[], { min = 0, spare = 0 } = {}) {
  const pool = squares.filter((q) => q.level >= 1 && q.level <= 7);
  const yLow = mean(pool.filter((q) => q.level === 1).map((q) => q.c.y));
  const yTop = Math.min(...pool.map((q) => q.c.y)) + 14;
  const step = (yTop - yLow) / Math.max(counts.length - 1 + spare, 1); // negative: up the page
  const size = (q: Square) => badgeSide(q, min);
  const apart = (q: Square, o: Square) => Math.hypot(q.c.x - o.c.x, q.c.y - o.c.y) >= ((size(q) + size(o)) / 2) * 0.95;
  const taken: Square[] = [];

  return counts.map((n, k) => {
    const target = yLow + k * step;
    // try a narrow band around the row's height first, then wider ones
    for (const widen of [0.4, 0.55, 0.7]) {
      const band = pool.filter((q) => Math.abs(q.c.y - target) <= Math.abs(step) * widen && taken.every((o) => apart(q, o)));
      if (band.length < n) continue;
      const half = Math.max(...band.map((q) => Math.abs(q.c.x))) * 0.9;
      const spread = Math.min(half, ((n - 1) / 2) * 110);
      const xs = Array.from({ length: n }, (_, j) => (n === 1 ? 0 : -spread + (2 * spread * j) / (n - 1)));
      const row: Square[] = [];
      for (const x of xs) {
        const prev = row.at(-1);
        const best = band
          .filter((q) => (!prev || q.c.x > prev.c.x) && [...taken, ...row].every((o) => apart(q, o)))
          .sort((a, b) => score(a, x) - score(b, x))[0];
        if (!best) break;
        row.push(best);
      }
      if (row.length === n) {
        taken.push(...row);
        return row;
      }
    }
    throw new Error(`The AASML tree has no room for a row of ${n} batches`);

    // close to the place in the row, close to its height, and large
    function score(q: Square, x: number) {
      return Math.abs(q.c.x - x) + 2 * Math.abs(q.c.y - target) - 0.5 * Math.min(q.s, 60);
    }
  });
}

const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;
const f1 = (n: number) => Math.round(n * 10) / 10;
export const squarePath = (q: Square) => `M${q.pts.map((p) => `${f1(p.x)} ${f1(p.y)}`).join('L')}Z`;

/** A badge outline: its square, scaled up about its centre to `min` when it is smaller */
export function badgePath(q: Square, min: number) {
  const k = badgeSide(q, min) / q.s;
  return `M${q.pts.map((p) => `${f1(q.c.x + (p.x - q.c.x) * k)} ${f1(q.c.y + (p.y - q.c.y) * k)}`).join('L')}Z`;
}
