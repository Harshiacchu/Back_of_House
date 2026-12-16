import { lazy } from 'react';
import { Route, Routes } from 'react-router-dom';

import Layout from './components/Layout.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import IntroPage from './features/intro/pages/IntroPage.jsx';
import { pages } from './pageLoaders.js';
import NotFoundPage from './pages/NotFoundPage.jsx';

// The home page ships in the main bundle; every other page is its own chunk, loaded the first
// time someone opens it (and prefetched when they point at a link to it; see pageLoaders.js).
const LoginPage = lazy(pages.login);
const RegisterPage = lazy(pages.register);
const VerifyPage = lazy(pages.verify);
const RestaurantsPage = lazy(pages.restaurants);
const RestaurantDetailPage = lazy(pages.restaurantDetail);
const InsightsPage = lazy(pages.insights);
const VisitLogPage = lazy(pages.visits);
const PollsPage = lazy(pages.polls);
const PollDetailPage = lazy(pages.pollDetail);
const SpotsPage = lazy(pages.spots);

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<IntroPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route path="verify" element={<VerifyPage />} />

        {/* Harshitha: Kitchen Reports (public) */}
        <Route path="restaurants" element={<RestaurantsPage />} />
        <Route path="restaurants/:id" element={<RestaurantDetailPage />} />
        <Route path="insights" element={<InsightsPage />} />

        {/* Private: logged-in users only */}
        <Route element={<ProtectedRoute />}>
          {/* Harshitha: Visit Log */}
          <Route path="visits" element={<VisitLogPage />} />
          {/* Ayush: Group Picks & My Spots */}
          <Route path="polls" element={<PollsPage />} />
          <Route path="polls/:id" element={<PollDetailPage />} />
          <Route path="spots" element={<SpotsPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

// Takes no props.
App.propTypes = {};
