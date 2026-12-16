// Load test for the public API: fires requests at a running server with a fixed number of
// concurrent clients and reports throughput and latency percentiles per endpoint.
//
//   npm run benchmark                         # http://localhost:3000, 20 clients, 10 s each
//   npm run benchmark -- --url https://back-of-house.onrender.com --clients 10 --seconds 5
//
// Point it at your own deployment only. In production the server allows 300 requests a minute
// per client IP and answers 429 past that; those are counted separately.
const args = Object.fromEntries(
  process.argv
    .slice(2)
    .join(' ')
    .split('--')
    .filter(Boolean)
    .map((pair) => pair.trim().split(/\s+/)),
);
const BASE = args.url ?? 'http://localhost:3000';
const CLIENTS = Number(args.clients ?? 20);
const SECONDS = Number(args.seconds ?? 10);

const ENDPOINTS = [
  '/api/health',
  '/api/restaurants?limit=10',
  '/api/restaurants?q=pizza&limit=10',
  '/api/restaurants/suggest?q=nood',
  '/api/restaurants/neighborhoods',
  '/api/restaurants/heatmap',
];

const percentile = (sorted, p) =>
  sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * p))];

async function hammer(path) {
  const times = [];
  const counts = { ok: 0, limited: 0, failed: 0 };
  const stopAt = Date.now() + SECONDS * 1000;
  // Each client sends one request at a time; the clients run side by side.
  const client = async () => {
    while (Date.now() < stopAt) {
      const start = performance.now();
      try {
        const res = await fetch(`${BASE}${path}`);
        await res.arrayBuffer();
        if (res.status === 429) counts.limited += 1;
        else if (res.ok) counts.ok += 1;
        else counts.failed += 1;
      } catch {
        counts.failed += 1;
      }
      times.push(performance.now() - start);
    }
  };
  await Promise.all(Array.from({ length: CLIENTS }, client));
  times.sort((a, b) => a - b);
  return {
    endpoint: path,
    'req/s': Math.round(times.length / SECONDS),
    'p50 ms': Math.round(percentile(times, 0.5)),
    'p95 ms': Math.round(percentile(times, 0.95)),
    'p99 ms': Math.round(percentile(times, 0.99)),
    ...counts,
  };
}

console.info(`Benchmarking ${BASE} with ${CLIENTS} clients for ${SECONDS}s per endpoint`);
const results = [];
// One endpoint at a time, so results don't mix.
for (const path of ENDPOINTS) {
  results.push(await hammer(path));
}
console.table(results);
