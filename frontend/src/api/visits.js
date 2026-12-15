import { request, toQuery } from './client.js';

const VISITS_PAGE = 500;

// GET /api/visits?limit=&cursor= -> { items: [visit], nextCursor } (newest first, each with
// inspectionAtVisit)
export const listVisitsPage = (cursor, signal) =>
  request(`/visits${toQuery({ limit: VISITS_PAGE, cursor })}`, { signal });

// The Visit Log's stats and passport need the whole log, so follow the cursor to the end.
// Almost every log fits in the first page; a long one costs one extra request per 500 visits.
export async function listVisits(signal) {
  const items = [];
  let cursor;
  do {
    // Each page needs the cursor from the one before, so these requests can't run in parallel.
    // eslint-disable-next-line no-await-in-loop
    const page = await listVisitsPage(cursor, signal);
    items.push(...page.items);
    cursor = page.nextCursor;
  } while (cursor);
  return { items };
}
// GET /api/visits/recap?year= -> { recap: { year, meals, neighborhoods, cleanShare, ... } }
export const getVisitRecap = (year, signal) =>
  request(`/visits/recap${toQuery({ year })}`, { signal });
// body: { restaurantId, visitDate, dish, rating, notes } -> { visit }
export const createVisit = (visit) => request('/visits', { method: 'POST', body: visit });
export const updateVisit = (id, visit) => request(`/visits/${id}`, { method: 'PUT', body: visit });
export const deleteVisit = (id) => request(`/visits/${id}`, { method: 'DELETE' });
