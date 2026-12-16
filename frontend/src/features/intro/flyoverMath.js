// Geometry for the homepage flyover. The map is drawn flat in a 1000 x 1130 box and tilted
// with CSS 3D; pins sit in a flat layer on top, so their screen positions are worked out
// here with the same maths the browser uses for the tilted map.

// Must match backend/scripts/build-boston-map.js.
const LON0 = -71.19;
const LON1 = -70.98;
const LAT1 = 42.4;
const SCALE = 1000 / (LON1 - LON0);
const SCALE_Y = SCALE / Math.cos((42.31 * Math.PI) / 180);

export const PERSPECTIVE = 1500;

export const toMap = (lng, lat) => [(lng - LON0) * SCALE, (LAT1 - lat) * SCALE_Y];

export const clamp01 = (x) => Math.max(0, Math.min(1, x));
export const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);

// Score bands match utils/severity.js: 0 is clean, 50+ is serious.
export function bandOf(score) {
  if (score === 0) return 'clean';
  return score >= 50 ? 'serious' : 'minor';
}

// Latest inspection score of each kitchen, from the heatmap's per-quarter cells.
export function latestScores(heatmap) {
  const latest = new Array(heatmap.points.length).fill(null);
  for (const { cells } of heatmap.quarters) {
    for (let i = 0; i < cells.length; i += 2) latest[cells[i]] = cells[i + 1];
  }
  return latest;
}

// Per neighborhood: kitchen count, clean / serious counts, and the median position as its pin.
export function neighborhoodStats(heatmap, latest) {
  const byHood = new Map();
  heatmap.points.forEach(([lng, lat, hood], i) => {
    const name = heatmap.hoods[hood];
    if (!byHood.has(name)) byHood.set(name, { name, xs: [], ys: [], clean: 0, serious: 0 });
    const entry = byHood.get(name);
    const [x, y] = toMap(lng, lat);
    entry.xs.push(x);
    entry.ys.push(y);
    const band = latest[i] === null ? null : bandOf(latest[i]);
    if (band === 'clean') entry.clean += 1;
    if (band === 'serious') entry.serious += 1;
  });
  const median = (values) => values.sort((a, b) => a - b)[values.length >> 1];
  return [...byHood.values()].map(({ xs, ys, ...rest }) => ({
    ...rest,
    kitchens: xs.length,
    x: median(xs),
    y: median(ys),
  }));
}

// A tour order that hops to the nearest unvisited neighborhood, starting downtown.
export function tourOrder(stops, start = 'North End') {
  const left = [...stops];
  const first = left.findIndex((s) => s.name === start);
  const order = left.splice(Math.max(0, first), 1);
  while (left.length) {
    const { x, y } = order.at(-1);
    let best = 0;
    left.forEach((s, i) => {
      if (Math.hypot(s.x - x, s.y - y) < Math.hypot(left[best].x - x, left[best].y - y)) best = i;
    });
    order.push(...left.splice(best, 1));
  }
  return order;
}

// The camera: map point (cx, cy) is drawn at screen point (ax, ay), then the map is scaled,
// spun and tilted about that point. `perspectiveOrigin` is in screen pixels.
export function cssTransform({ cx, cy, ax, ay, zoom, spin, tilt }) {
  return {
    transformOrigin: `${cx}px ${cy}px`,
    transform: `translate(${ax - cx}px, ${ay - cy}px) rotateX(${tilt}deg) rotateZ(${spin}deg) scale(${zoom})`,
  };
}

export function projectPoint(camera, perspectiveOrigin, x, y) {
  const { cx, cy, ax, ay, zoom, spin, tilt } = camera;
  const px = (x - cx) * zoom;
  const py = (y - cy) * zoom;
  const r = (spin * Math.PI) / 180;
  const a = (tilt * Math.PI) / 180;
  const x1 = px * Math.cos(r) - py * Math.sin(r);
  const y1 = px * Math.sin(r) + py * Math.cos(r);
  const y2 = y1 * Math.cos(a);
  const z = y1 * Math.sin(a);
  const k = PERSPECTIVE / (PERSPECTIVE - z);
  const [ox, oy] = perspectiveOrigin;
  return { x: ox + (ax + x1 - ox) * k, y: oy + (ay + y2 - oy) * k, k, z };
}
