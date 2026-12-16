// Google ratings and reviews for a kitchen report, from Places API (New).
//
// Two calls, both server-side so the key never reaches the browser:
//   1. Text Search, asking only for place IDs (a free SKU), boxed to ~200 m around the
//      restaurant's coordinates so a same-named place across town cannot match.
//   2. Place Details for that ID: rating, review count, price and up to five reviews.
// Only the place ID is stored (Google's terms allow keeping IDs; review content is fetched
// fresh). A daily cap on Place Details keeps usage inside the free tier.
import { env, isGoogleEnabled } from '../../config/env.js';
import { restaurants } from './restaurants.repository.js';

const API = 'https://places.googleapis.com/v1';
const BOX = 0.002; // degrees, roughly 200 m in Boston
const RECHECK_MS = 30 * 24 * 60 * 60 * 1000; // try again a month after finding no match
const TIMEOUT_MS = 6000;
const DETAIL_FIELDS = [
  'id',
  'displayName',
  'rating',
  'userRatingCount',
  'priceLevel',
  'priceRange',
  'googleMapsUri',
  'businessStatus',
  'reviews',
].join(',');

const PRICE_LEVELS = {
  PRICE_LEVEL_FREE: 0,
  PRICE_LEVEL_INEXPENSIVE: 1,
  PRICE_LEVEL_MODERATE: 2,
  PRICE_LEVEL_EXPENSIVE: 3,
  PRICE_LEVEL_VERY_EXPENSIVE: 4,
};

// Place Details calls made today (resets at midnight UTC or on restart).
const usage = { day: '', count: 0 };
function takeDailyQuota() {
  const today = new Date().toISOString().slice(0, 10);
  if (usage.day !== today) Object.assign(usage, { day: today, count: 0 });
  if (usage.count >= env.google.dailyLimit) return false;
  usage.count += 1;
  return true;
}

async function callGoogle(path, { method = 'GET', fieldMask, body }) {
  const response = await fetch(`${API}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': env.google.placesApiKey,
      'X-Goog-FieldMask': fieldMask,
    },
    body: body && JSON.stringify(body),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`Places API ${response.status}`);
  return response.json();
}

async function searchPlaceId({ name, address, location }) {
  const [lng, lat] = location?.coordinates ?? [];
  const body = {
    textQuery: [name, address, 'Boston, MA'].filter(Boolean).join(', '),
    pageSize: 1,
    languageCode: 'en',
  };
  if (Number.isFinite(lat) && Number.isFinite(lng)) {
    body.locationRestriction = {
      rectangle: {
        low: { latitude: lat - BOX, longitude: lng - BOX },
        high: { latitude: lat + BOX, longitude: lng + BOX },
      },
    };
  }
  const data = await callGoogle('/places:searchText', {
    method: 'POST',
    fieldMask: 'places.id',
    body,
  });
  return data.places?.[0]?.id ?? null;
}

// The stored place ID, or a fresh lookup when there is none (or the last miss is a month old).
async function placeIdFor(restaurant) {
  const saved = restaurant.google;
  if (saved?.placeId) return saved.placeId;
  if (saved && Date.now() - new Date(saved.checkedAt).getTime() < RECHECK_MS) return null;

  const placeId = await searchPlaceId(restaurant);
  await restaurants().updateOne(
    { _id: restaurant._id },
    { $set: { google: { placeId, checkedAt: new Date() } } },
  );
  return placeId;
}

function formatPriceRange(range) {
  const start = Number(range?.startPrice?.units);
  const end = Number(range?.endPrice?.units);
  if (!Number.isFinite(start)) return null;
  return Number.isFinite(end) ? `$${start}–${end}` : `$${start}+`;
}

function toReview(review) {
  const author = review.authorAttribution ?? {};
  return {
    author: author.displayName || 'A Google user',
    authorUrl: author.uri || null,
    authorPhoto: author.photoUri || null,
    rating: review.rating ?? null,
    when: review.relativePublishTimeDescription || '',
    publishedAt: review.publishTime || null,
    text: review.text?.text || review.originalText?.text || '',
    url: review.googleMapsUri || null,
  };
}

function toPlace(details) {
  return {
    name: details.displayName?.text ?? null,
    rating: details.rating ?? null,
    ratingCount: details.userRatingCount ?? 0,
    priceLevel: PRICE_LEVELS[details.priceLevel] ?? null,
    priceRange: formatPriceRange(details.priceRange),
    mapsUrl: details.googleMapsUri ?? null,
    closed: details.businessStatus === 'CLOSED_PERMANENTLY',
    reviews: (details.reviews ?? []).map(toReview).filter((r) => r.text),
  };
}

// { status: 'disabled' | 'not_found' | 'busy' | 'unavailable' | 'ok', place? }
export async function googleSummary(id) {
  if (!isGoogleEnabled) return { status: 'disabled' };

  const restaurant = await restaurants().findOne(
    { _id: id },
    { projection: { name: 1, address: 1, location: 1, google: 1 } },
  );
  if (!restaurant) return null;

  try {
    const placeId = await placeIdFor(restaurant);
    if (!placeId) return { status: 'not_found' };
    if (!takeDailyQuota()) return { status: 'busy' };
    const details = await callGoogle(`/places/${encodeURIComponent(placeId)}?languageCode=en`, {
      fieldMask: DETAIL_FIELDS,
    });
    return { status: 'ok', place: toPlace(details) };
  } catch (err) {
    console.warn(`Google lookup failed for ${id}: ${err.message}`);
    return { status: 'unavailable' };
  }
}
