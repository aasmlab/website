/**
 * The Pythagoras tree for the academic tree (PythagorasTree.astro).
 *
 * A square, and on its top edge a right triangle whose two other sides carry two smaller
 * squares; and so on, `DEPTH` levels. With a 45° triangle each child is 1/√2 of its parent.
 * Each generation of batches sits on one level of squares, oldest lowest: generation k on
 * level k + 1, on the highest squares of that level that are far enough apart to label.
 */

type Pt = { x: number; y: number };
/** `parent` is the index in the returned list of the square this one grows from (-1 for the trunk) */
export type Square = { level: number; pts: Pt[]; c: Pt; s: number; parent: number };

export const DEPTH = 9;
export const ANGLE = 45; // the right triangle's angle at the left square, in degrees

/** All squares of the tree, from a base square of side `s` at the origin */
export function pythagoras(s: number) {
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
    if (level === DEPTH) return;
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

/**
 * Pick `n` squares on a level to carry batch labels: the highest first, each at least `sep`
 * square-widths from the others, then ordered left to right.
 */
export function pick(squares: Square[], level: number, n: number, sep = 1.7) {
  const pool = squares.filter((q) => q.level === level).sort((a, b) => a.c.y - b.c.y);
  const out: Square[] = [];
  for (const q of pool) {
    if (out.length === n) break;
    if (out.every((o) => Math.hypot(o.c.x - q.c.x, o.c.y - q.c.y) >= q.s * sep)) out.push(q);
  }
  return out.sort((a, b) => a.c.x - b.c.x);
}

const f1 = (n: number) => Math.round(n * 10) / 10;
export const squarePath = (q: Square) => `M${q.pts.map((p) => `${f1(p.x)} ${f1(p.y)}`).join('L')}Z`;
