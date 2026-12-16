import PropTypes from 'prop-types';
import { useEffect, useRef } from 'react';

import './JourneyRoute.css';

const PLANE =
  'M0 -14 L2.5 -5 L13 2 L13 5 L2.5 1.5 L2 9 L6 12 L6 14 L0 12.5 L-6 14 L-6 12 L-2 9 L-2.5 1.5 L-13 5 L-13 2 L-2.5 -5 Z';

// The rest of the homepage as the tour's next legs: a dashed route runs down the left edge,
// fills in as you scroll, and the flyover's plane rides its tip from stop to stop.
export default function JourneyRoute({ children }) {
  const rootRef = useRef(null);
  const fillRef = useRef(null);
  const planeRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      root?.style.setProperty('--journey-progress', '1');
      return undefined;
    }
    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = root.getBoundingClientRect();
      // The plane sits at 60% of the window's height as you read down the page.
      const done = (window.innerHeight * 0.6 - rect.top) / rect.height;
      const progress = Math.max(0, Math.min(1, done));
      fillRef.current.style.transform = `scaleY(${progress})`;
      planeRef.current.style.transform = `translate(-50%, ${progress * rect.height}px)`;
      planeRef.current.style.opacity = progress > 0.01 && progress < 0.995 ? '1' : '0';
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);

  return (
    <div className="journey">
      <div ref={rootRef} className="journey__inner">
        <div className="journey__spine" aria-hidden="true">
          <span ref={fillRef} className="journey__fill" />
          <svg ref={planeRef} className="journey__plane" viewBox="-15 -15 30 30">
            <path d={PLANE} transform="rotate(180)" />
          </svg>
        </div>
        {children}
      </div>
    </div>
  );
}

JourneyRoute.propTypes = {
  // The homepage sections, in route order.
  children: PropTypes.node.isRequired,
};
