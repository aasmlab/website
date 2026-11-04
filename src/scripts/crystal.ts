/**
 * Background lattice for the middle of each page: a flat, close-packed atomic layer drawn as
 * small hollow atoms and hairline bonds, kept quiet so text reads comfortably over it.
 * Two quiet details from molecular dynamics: two grains meeting at a slight angle along a
 * curved grain boundary, and a small void whose rim atoms are picked out in faint brass.
 * The atoms vibrate very slightly; the layer drifts with scroll for a little depth.
 */

type Atom = { x: number; y: number; g: 0 | 1; i: number; j: number; p: number; q: number; rim: boolean; edge: boolean };

export function createCrystal(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')!;
  let W = 0;
  let H = 0;
  let atoms: Atom[] = [];
  let bonds: [number, number][] = [];
  const a = 26; // spacing between neighbouring atoms, in CSS px
  const span = 2.4; // generate a little beyond the screen so parallax never shows an edge

  const build = () => {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let seed = 5;
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const cx = W / 2;
    const cy = (H * span) / 2;
    // Grain boundary: a gentle curve down the right third of the screen
    const boundary = (y: number) => W * 0.68 + Math.sin(y / 260) * 40;
    // A small void in the left grain
    const vx = W * 0.2;
    const vy = H * 0.9;
    const voidR = a * 1.6;

    atoms = [];
    const index = new Map<string, number>();
    const grains: { angle: number; g: 0 | 1 }[] = [
      { angle: 0, g: 0 },
      { angle: (11 * Math.PI) / 180, g: 1 },
    ];
    const R = Math.hypot(W, H * span) / 2 + a * 2;
    const n = Math.ceil(R / a) + 1;
    for (const { angle, g } of grains) {
      const c = Math.cos(angle);
      const s = Math.sin(angle);
      for (let j = -n; j <= n; j++)
        for (let i = -n; i <= n; i++) {
          // hexagonal lattice in the grain's own frame, then rotated into place
          const lx = (i + j / 2) * a;
          const ly = j * a * (Math.sqrt(3) / 2);
          const x = cx + lx * c - ly * s;
          const y = cy + lx * s + ly * c;
          if (x < -a || x > W + a || y < -a || y > H * span + a) continue;
          const b = boundary(y);
          const inGrain = g === 0 ? x < b - a * 0.35 : x > b + a * 0.35;
          if (!inGrain) continue;
          const dv = Math.hypot(x - vx, y - vy);
          if (dv < voidR) continue;
          if (rand() < 0.003) continue; // the odd vacancy
          index.set(`${g},${i},${j}`, atoms.length);
          atoms.push({
            x,
            y,
            g,
            i,
            j,
            p: rand() * 6.283,
            q: rand() * 6.283,
            rim: dv < voidR + a * 0.9,
            edge: Math.abs(x - b) < a * 1.1,
          });
        }
    }
    // Bonds to neighbours within the same grain only, so the boundary shows as a seam
    bonds = [];
    atoms.forEach((at, k) => {
      for (const [di, dj] of [
        [1, 0],
        [0, 1],
        [-1, 1],
      ]) {
        const m = index.get(`${at.g},${at.i + di},${at.j + dj}`);
        if (m !== undefined) bonds.push([k, m]);
      }
    });
  };

  const draw = (t: number, scrollFrac: number, still: boolean) => {
    ctx.clearRect(0, 0, W, H);
    const shift = scrollFrac * H * (span - 1); // slow parallax through the taller layer
    const amp = still ? 0 : 0.7;
    const xs = new Float32Array(atoms.length);
    const ys = new Float32Array(atoms.length);
    for (let k = 0; k < atoms.length; k++) {
      const at = atoms[k];
      xs[k] = at.x + amp * Math.sin(t * 1.3 + at.p);
      ys[k] = at.y - shift + amp * Math.sin(t * 1.1 + at.q);
    }
    const visible = (k: number) => ys[k] > -a && ys[k] < H + a;

    ctx.lineWidth = 0.8;
    ctx.strokeStyle = 'rgba(61, 118, 87, 0.09)';
    ctx.beginPath();
    for (const [p, q] of bonds) {
      if (!visible(p) && !visible(q)) continue;
      ctx.moveTo(xs[p], ys[p]);
      ctx.lineTo(xs[q], ys[q]);
    }
    ctx.stroke();

    const ring = (filter: (at: Atom) => boolean, stroke: string, fill: string) => {
      ctx.strokeStyle = stroke;
      ctx.fillStyle = fill;
      ctx.beginPath();
      for (let k = 0; k < atoms.length; k++) {
        if (!visible(k) || !filter(atoms[k])) continue;
        ctx.moveTo(xs[k] + 2.6, ys[k]);
        ctx.arc(xs[k], ys[k], 2.6, 0, Math.PI * 2);
      }
      ctx.fill();
      ctx.stroke();
    };
    ctx.lineWidth = 1;
    ring((at) => !at.rim && !at.edge, 'rgba(61, 118, 87, 0.32)', 'rgba(246, 247, 243, 0.9)');
    ring((at) => at.edge && !at.rim, 'rgba(61, 118, 87, 0.2)', 'rgba(246, 247, 243, 0.9)');
    ring((at) => at.rim, 'rgba(154, 118, 55, 0.45)', 'rgba(246, 240, 228, 0.9)');
  };

  return { build, draw };
}
