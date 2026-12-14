import { request, toQuery } from './client.js';

// GET /api/restaurants?q&neighborhood&trajectory&sort&cursor&limit
//   -> { items: [restaurantSummary], total (first page only, else null), nextCursor }
export const searchRestaurants = (params, signal) =>
  request(`/restaurants${toQuery(params)}`, { signal });

// GET /api/restaurants/suggest?q=&neighborhood= -> { suggestions: [{ _id, name, neighborhood, summary }] }
export const suggestRestaurants = (q, neighborhood, signal) =>
  request(`/restaurants/suggest${toQuery({ q, neighborhood })}`, { signal });

// GET /api/restaurants/heatmap -> { hoods, points: [[lng, lat, hood]], quarters: [{ label, cells: [point, score, …] }] }
export const getHeatmap = (signal) => request('/restaurants/heatmap', { signal });

// GET /api/restaurants/neighborhoods -> { neighborhoods: [string] }
export const getNeighborhoods = (signal) => request('/restaurants/neighborhoods', { signal });

// GET /api/restaurants/:id -> { restaurant, inspections: [inspection] } (newest first)
export const getRestaurant = (id, signal) => request(`/restaurants/${id}`, { signal });

// GET /api/restaurants/insights -> { asOf, city, neighborhoods, quarters, pastYear }
export const getInsights = (signal) => request('/restaurants/insights', { signal });

// GET /api/restaurants/:id/google -> { status: 'ok' | 'disabled' | 'not_found' | 'busy' | 'unavailable', place? }
export const getGoogleSummary = (id, signal) => request(`/restaurants/${id}/google`, { signal });
