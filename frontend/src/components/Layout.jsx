import { Suspense, useEffect } from 'react';
import { Outlet, useLocation, useNavigationType } from 'react-router-dom';

import LoadingState from './LoadingState.jsx';
import NavBar from './NavBar.jsx';
import Tour, { START_TOUR_EVENT } from './Tour.jsx';
import { prefetchPage } from '../pageLoaders.js';
import './Layout.css';

// Pages that draw edge to edge (no centred content column).
const FULL_BLEED = new Set(['/', '/login', '/register', '/verify']);

const firstPath = window.location.pathname;
let hasNavigated = false;

export default function Layout() {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();
  const fullBleed = FULL_BLEED.has(pathname);

  // Opening a new page starts at the top; Back/Forward (POP) keeps the browser's own scroll spot.
  useEffect(() => {
    if (navigationType !== 'POP') window.scrollTo(0, 0);
  }, [pathname, navigationType]);

  // After moving to another page, focus its main heading: screen readers announce the new
  // page, and Tab carries on from there instead of from the link that was clicked. A page
  // that already put focus inside itself (an opened form, say) keeps it. Lazy pages and
  // pages that fetch before showing their title get up to two seconds to render it.
  useEffect(() => {
    // The page the visitor arrived on keeps the browser's own focus, so the first Tab lands on
    // "Skip to content". Tracked at module level: Layout can mount more than once on load.
    if (!hasNavigated) {
      if (pathname === firstPath) return undefined;
      hasNavigated = true;
    }
    let tries = 0;
    let timer;
    const focusHeading = () => {
      const main = document.getElementById('main');
      const active = document.activeElement;
      if (!main || (main.contains(active) && active !== main)) return;
      const heading = main.querySelector('h1');
      if (!heading) {
        tries += 1;
        if (tries < 40) timer = setTimeout(focusHeading, 50);
        return;
      }
      heading.setAttribute('tabindex', '-1');
      heading.focus({ preventScroll: true });
    };
    timer = setTimeout(focusHeading, 0);
    return () => clearTimeout(timer);
  }, [pathname]);

  // Prefetch a page's code when a pointer rests on, or keyboard focus reaches, a link to it.
  useEffect(() => {
    const onIntent = (event) => {
      const link = event.target.closest?.('a[href^="/"]');
      if (link) prefetchPage(link.getAttribute('href'));
    };
    document.addEventListener('pointerover', onIntent, { passive: true });
    document.addEventListener('focusin', onIntent);
    return () => {
      document.removeEventListener('pointerover', onIntent);
      document.removeEventListener('focusin', onIntent);
    };
  }, []);

  return (
    <div className={fullBleed ? 'layout' : 'layout layout--app'}>
      <a className="layout__skip" href="#main">
        Skip to content
      </a>
      <NavBar />
      <main id="main" className={fullBleed ? 'layout__main--bleed' : 'layout__main'}>
        <Suspense fallback={<LoadingState label="Loading page…" />}>
          <div key={pathname} className="layout__page">
            <Outlet />
          </div>
        </Suspense>
      </main>
      <footer className="layout__footer">
        <div className="layout__footer-inner">
          <p className="layout__footer-brand">Back of House</p>
          <p>
            Inspection data from the City of Boston Food Establishment Inspections dataset,
            published on Analyze Boston. Scores and trajectories are calculated by Back of House.
          </p>
          <p>Back of House · CS5610 Web Development · Northeastern University</p>
          <button
            type="button"
            className="btn btn--ghost btn--small layout__tour"
            onClick={() => window.dispatchEvent(new Event(START_TOUR_EVENT))}
          >
            Take the tour
          </button>
        </div>
      </footer>
      <Tour />
    </div>
  );
}

// Takes no props.
Layout.propTypes = {};
