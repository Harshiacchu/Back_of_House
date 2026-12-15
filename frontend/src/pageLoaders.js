// One loader per lazily loaded page. App.jsx hands them to React.lazy; prefetchPage() calls the
// same function early, and the browser reuses the chunk once it has it.
export const pages = {
  login: () => import('./features/auth/pages/LoginPage.jsx'),
  register: () => import('./features/auth/pages/RegisterPage.jsx'),
  verify: () => import('./features/auth/pages/VerifyPage.jsx'),
  restaurants: () => import('./features/restaurants/pages/RestaurantsPage.jsx'),
  restaurantDetail: () => import('./features/restaurants/pages/RestaurantDetailPage.jsx'),
  insights: () => import('./features/insights/pages/InsightsPage.jsx'),
  visits: () => import('./features/visits/pages/VisitLogPage.jsx'),
  polls: () => import('./features/polls/pages/PollsPage.jsx'),
  pollDetail: () => import('./features/polls/pages/PollDetailPage.jsx'),
  spots: () => import('./features/spots/pages/SpotsPage.jsx'),
};

// Which page a link goes to, by its path.
function pageFor(path) {
  if (path === '/login') return pages.login;
  if (path === '/register') return pages.register;
  if (path === '/verify') return pages.verify;
  if (path === '/restaurants') return pages.restaurants;
  if (path.startsWith('/restaurants/')) return pages.restaurantDetail;
  if (path === '/insights') return pages.insights;
  if (path === '/visits') return pages.visits;
  if (path === '/polls') return pages.polls;
  if (path.startsWith('/polls/')) return pages.pollDetail;
  if (path === '/spots') return pages.spots;
  return null;
}

const started = new Set();

// Starts downloading a page's code when the user points at or focuses a link to it, so the
// click usually lands on a page that is already loaded.
export function prefetchPage(path) {
  const load = pageFor(path.split('?')[0]);
  if (!load || started.has(load)) return;
  started.add(load);
  load().catch(() => started.delete(load));
}
