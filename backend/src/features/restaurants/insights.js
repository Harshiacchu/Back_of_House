import { inspections, restaurants } from './restaurants.repository.js';

// "Boston at a glance": citywide numbers for the Insights page, built with a few aggregations.
// Inspection data only changes when the seed runs, so the result is built once per server
// process and kept in memory (a few KB).
const CLEAN_BELOW = 20; // severity bands, matching the frontend's utils/severity.js
const SERIOUS_FROM = 50;
const MIN_KITCHENS = 30; // neighborhoods with fewer kitchens are too small to rank fairly
const YEAR_MS = 365 * 24 * 60 * 60 * 1000;
const TOP_PROBLEMS = 6;

// True when the newest inspection falls in the quarter's last two weeks or later.
const quarterIsOver = ({ year, quarter }, latest) =>
  latest && latest >= new Date(Date.UTC(year, quarter * 3, 1) - 14 * 24 * 60 * 60 * 1000);
const share = (part, whole) => (whole ? Math.round((part / whole) * 1000) / 10 : 0);
const round1 = (n) => Math.round(n * 10) / 10;

function neighborhoodStats() {
  return restaurants()
    .aggregate([
      { $match: { neighborhood: { $nin: [null, '', 'Boston'] } } },
      {
        $group: {
          _id: '$neighborhood',
          kitchens: { $sum: 1 },
          avgScore: { $avg: '$summary.severityScore' },
          clean: { $sum: { $cond: [{ $lt: ['$summary.severityScore', CLEAN_BELOW] }, 1, 0] } },
          improving: { $sum: { $cond: [{ $eq: ['$summary.trajectory', 'Improving'] }, 1, 0] } },
          slipping: { $sum: { $cond: [{ $eq: ['$summary.trajectory', 'Slipping'] }, 1, 0] } },
        },
      },
      { $match: { kitchens: { $gte: MIN_KITCHENS } } },
      { $sort: { avgScore: 1, _id: 1 } },
    ])
    .toArray();
}

function cityTotals() {
  return restaurants()
    .aggregate([
      {
        $group: {
          _id: null,
          kitchens: { $sum: 1 },
          avgScore: { $avg: '$summary.severityScore' },
          clean: { $sum: { $cond: [{ $lt: ['$summary.severityScore', CLEAN_BELOW] }, 1, 0] } },
          serious: { $sum: { $cond: [{ $gte: ['$summary.severityScore', SERIOUS_FROM] }, 1, 0] } },
          improving: { $sum: { $cond: [{ $eq: ['$summary.trajectory', 'Improving'] }, 1, 0] } },
          steady: { $sum: { $cond: [{ $eq: ['$summary.trajectory', 'Steady'] }, 1, 0] } },
          slipping: { $sum: { $cond: [{ $eq: ['$summary.trajectory', 'Slipping'] }, 1, 0] } },
        },
      },
    ])
    .toArray()
    .then(([row]) => row);
}

function quarterTrend() {
  return inspections()
    .aggregate([
      {
        $group: {
          _id: {
            year: { $year: '$date' },
            quarter: { $ceil: { $divide: [{ $month: '$date' }, 3] } },
          },
          inspections: { $sum: 1 },
          avgScore: { $avg: '$severityScore' },
          passed: { $sum: { $cond: [{ $eq: ['$result', 'Pass'] }, 1, 0] } },
          serious: { $sum: { $cond: [{ $gte: ['$severityScore', SERIOUS_FROM] }, 1, 0] } },
        },
      },
      { $sort: { '_id.year': 1, '_id.quarter': 1 } },
    ])
    .toArray();
}

// What inspectors cited in the 12 months up to the newest inspection on record.
async function pastYear() {
  const [{ latest } = {}] = await inspections()
    .aggregate([{ $group: { _id: null, latest: { $max: '$date' } } }])
    .toArray();
  if (!latest) return { latest: null, inspected: 0, categories: [], problems: [] };
  const since = new Date(latest.getTime() - YEAR_MS);

  const [facets] = await inspections()
    .aggregate([
      { $match: { date: { $gt: since } } },
      {
        $facet: {
          inspected: [{ $count: 'n' }],
          categories: [
            { $unwind: '$violations' },
            // Count each inspection once per category, however many lines it had.
            {
              $group: {
                _id: { inspection: '$_id', category: '$violations.category' },
                serious: { $max: { $cond: [{ $eq: ['$violations.level', 'Serious'] }, 1, 0] } },
              },
            },
            {
              $group: {
                _id: '$_id.category',
                inspections: { $sum: 1 },
                serious: { $sum: '$serious' },
              },
            },
            { $sort: { inspections: -1 } },
          ],
          problems: [
            { $unwind: '$violations' },
            { $match: { 'violations.level': 'Serious' } },
            {
              $group: {
                _id: '$violations.plain',
                category: { $first: '$violations.category' },
                n: { $sum: 1 },
              },
            },
            { $sort: { n: -1, _id: 1 } },
            { $limit: TOP_PROBLEMS },
          ],
        },
      },
    ])
    .toArray();

  return {
    latest,
    inspected: facets.inspected[0]?.n ?? 0,
    categories: facets.categories,
    problems: facets.problems,
  };
}

async function build() {
  const [totals, hoods, quarters, year] = await Promise.all([
    cityTotals(),
    neighborhoodStats(),
    quarterTrend(),
    pastYear(),
  ]);
  const kitchens = totals?.kitchens ?? 0;

  return {
    asOf: year.latest,
    city: {
      kitchens,
      inspections: quarters.reduce((sum, q) => sum + q.inspections, 0),
      avgScore: round1(totals?.avgScore ?? 0),
      cleanShare: share(totals?.clean, kitchens),
      seriousShare: share(totals?.serious, kitchens),
      trends: {
        Improving: share(totals?.improving, kitchens),
        Steady: share(totals?.steady, kitchens),
        Slipping: share(totals?.slipping, kitchens),
      },
    },
    neighborhoods: hoods.map((h) => ({
      name: h._id,
      kitchens: h.kitchens,
      avgScore: round1(h.avgScore),
      cleanShare: share(h.clean, h.kitchens),
      improvingShare: share(h.improving, h.kitchens),
      slippingShare: share(h.slipping, h.kitchens),
    })),
    quarters: quarters.map((q, i) => ({
      label: `${q._id.year} Q${q._id.quarter}`,
      // The newest quarter is usually still under way, so its numbers are not final.
      partial: i === quarters.length - 1 && !quarterIsOver(q._id, year.latest),
      inspections: q.inspections,
      avgScore: round1(q.avgScore),
      passShare: share(q.passed, q.inspections),
      seriousShare: share(q.serious, q.inspections),
    })),
    pastYear: {
      inspections: year.inspected,
      categories: year.categories.map((c) => ({
        category: c._id,
        share: share(c.inspections, year.inspected),
        seriousShare: share(c.serious, year.inspected),
      })),
      seriousProblems: year.problems.map((p) => ({
        text: p._id,
        category: p.category,
        count: p.n,
      })),
    },
  };
}

let once;
export function getInsights() {
  once ??= build().catch((err) => {
    once = undefined;
    throw err;
  });
  return once;
}
