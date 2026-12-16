// The food passport: a stamp for every neighborhood where you wrote a review, and stickers for
// milestones. Everything is worked out from the Visit Log itself, so editing or deleting a
// visit updates the passport too. A "review" is a logged visit with written notes.

// Deep stamp-ink colours (no yellow), picked per neighborhood so a stamp always looks the same.
const INKS = ['#24456b', '#7a2331', '#2f5d46', '#5a3d78', '#8a4a1f', '#1f5a66', '#6b2e52'];
const SHAPES = ['circle', 'rect', 'oval', 'octagon'];
const CLEAN = 0;
const SERIOUS_FROM = 50;

// Small stable hash, so the same neighborhood always gets the same ink, shape and tilt.
function hash(text) {
  let h = 7;
  for (const ch of text) h = (h * 31 + ch.codePointAt(0)) % 100003;
  return h;
}

// The stamp a neighborhood gives: always the same ink, shape and tilt for the same name.
export function stampFor(neighborhood, restaurant, date) {
  const h = hash(neighborhood);
  return {
    key: `hood:${neighborhood}`,
    neighborhood,
    restaurant,
    date,
    reviews: 1,
    ink: INKS[h % INKS.length],
    shape: SHAPES[(h >> 3) % SHAPES.length],
    tilt: ((h >> 5) % 23) - 11,
  };
}

export const isReview = (visit) => Boolean(visit.notes?.trim());
const hoodOf = (visit) => visit.restaurant.neighborhood || 'Boston';
const scoreOf = (visit) => visit.inspectionAtVisit?.severityScore;

// One stamp per neighborhood, from the first review written there.
export function stampsFrom(visits) {
  const reviews = visits.filter(isReview).sort((a, b) => a.visitDate.localeCompare(b.visitDate));
  const stamps = new Map();
  for (const visit of reviews) {
    const neighborhood = hoodOf(visit);
    if (stamps.has(neighborhood)) {
      stamps.get(neighborhood).reviews += 1;
      continue;
    }
    stamps.set(neighborhood, stampFor(neighborhood, visit.restaurant.name, visit.visitDate));
  }
  return [...stamps.values()];
}

// Milestone stickers: what each one asks for, and whether the log meets it yet.
export const STICKERS = [
  {
    key: 'first-review',
    title: 'First review',
    hint: 'Write a review of any visit',
    earned: ({ reviews }) => reviews.length >= 1,
  },
  {
    key: 'explorer',
    title: 'Explorer',
    hint: 'Collect stamps from 5 neighborhoods',
    earned: ({ stamps }) => stamps.length >= 5,
  },
  {
    key: 'clean-plate',
    title: 'Clean plate',
    hint: 'Review 3 kitchens that had a spotless inspection',
    earned: ({ reviews }) => reviews.filter((v) => scoreOf(v) === CLEAN).length >= 3,
  },
  {
    key: 'brave-palate',
    title: 'Brave palate',
    hint: 'Review a kitchen that had serious issues that day',
    earned: ({ reviews }) => reviews.some((v) => scoreOf(v) >= SERIOUS_FROM),
  },
  {
    key: 'regular',
    title: 'Regular',
    hint: 'Review the same place 3 times',
    earned: ({ reviews }) => {
      const counts = new Map();
      reviews.forEach((v) => counts.set(v.restaurant._id, (counts.get(v.restaurant._id) ?? 0) + 1));
      return [...counts.values()].some((n) => n >= 3);
    },
  },
  {
    key: 'critic',
    title: 'Critic',
    hint: 'Write 10 reviews',
    earned: ({ reviews }) => reviews.length >= 10,
  },
];

export function passportFrom(visits) {
  const reviews = visits.filter(isReview);
  const stamps = stampsFrom(visits);
  const stickers = STICKERS.map(({ earned, ...sticker }) => ({
    ...sticker,
    earned: earned({ reviews, stamps }),
  }));
  return { reviews: reviews.length, stamps, stickers };
}

// What a save just earned: stamps and stickers in `after` that were not in `before`.
export function newlyEarned(before, after) {
  const had = new Set([
    ...before.stamps.map((s) => s.key),
    ...before.stickers.filter((s) => s.earned).map((s) => s.key),
  ]);
  return {
    stamps: after.stamps.filter((s) => !had.has(s.key)),
    stickers: after.stickers.filter((s) => s.earned && !had.has(s.key)),
  };
}
