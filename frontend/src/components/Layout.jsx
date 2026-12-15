import { Suspense, useEffect } from 'react';
import { Outlet, useLocation, useNavigationType } from 'react-router-dom';

import LoadingState from './LoadingState.jsx';
import NavBar from './NavBar.jsx';
import { prefetchPage } from '../pageLoaders.js';
import './Layout.css';

// Pages that draw edge to edge (no centred content column).
const FULL_BLEED = new Set(['/', '/login', '/register', '/verify']);

export default function Layout() {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();
  const fullBleed = FULL_BLEED.has(pathname);

  // Opening a new page starts at the top; Back/Forward (POP) keeps the browser's own scroll spot.
  useEffect(() => {
    if (navigationType !== 'POP') window.scrollTo(0, 0);
  }, [pathname, navigationType]);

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
          <Outlet />
        </Suspense>
      </main>
      <footer className="layout__footer">
        <div className="layout__footer-inner">
          <p>
            Inspection data from the City of Boston Food Establishment Inspections dataset,
            published on Analyze Boston. Scores and trajectories are calculated by Back of House.
          </p>
          <p>Back of House · CS5610 Web Development · Northeastern University</p>
        </div>
      </footer>
    </div>
  );
}

// Takes no props.
Layout.propTypes = {};
